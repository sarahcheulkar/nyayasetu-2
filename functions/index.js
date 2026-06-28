const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const admin = require("firebase-admin");

admin.initializeApp();

// 1. Role Management: Set custom claims when a user profile is created
exports.setUserRole = onDocumentCreated("users/{uid}", async (event) => {
  const userData = event.data?.data();
  if (!userData) return;

  const role = userData.role || "citizen";
  const orgId = userData.orgId || null;

  try {
    await admin.auth().setCustomUserClaims(event.params.uid, {
      role: role,
      orgId: orgId,
    });
    console.log(`Successfully set claims for ${event.params.uid}: role=${role}`);
  } catch (error) {
    console.error(`Error setting claims for ${event.params.uid}:`, error);
  }
});

const { retrieveContext } = require("./ragEngine");

// 2. AI Proxy: Securely call AI without exposing API keys with RAG integration
exports.aiChat = onCall({ enforceAppCheck: false }, async (request) => {
  const { query, sessionId, language } = request.data;
  const userId = request.auth?.uid;

  if (!userId) {
    throw new HttpsError("unauthenticated", "Login required");
  }

  // 1. Semantic Search (RAG)
  const legalContext = await retrieveContext(query);

  // 2. Augment Prompt
  const augmentedPrompt = `
You are an expert Indian Legal AI. Answer the user's query based ONLY on the provided legal context.
${legalContext}

USER QUERY: ${query}
`;

  // 3. In a real app, call OpenAI/Gemini with augmentedPrompt here:
  // const apiKey = process.env.OPENAI_API_KEY;
  
  const mockResponse = `[RAG Augmented Response] I am the AI legal assistant. Based on the semantic search, here is the relevant law:\n\n${legalContext}\n\nMy analysis of your query "${query}" based on the above sections...\n\n*⚠️ DISCLAIMER: This is AI-generated legal information, not legal advice. Consult a qualified advocate before taking legal action.*`;

  // Log to audit
  await admin.firestore().collection("audit_logs").add({
    userId: userId,
    action: "ai_chat",
    query: query.substring(0, 200),
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
  });

  return { response: mockResponse };
});
