import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const pdf = require('pdf-parse');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ipcPdfPath = path.join(process.env.USERPROFILE, '.gemini', 'antigravity', 'brain', '1f486c85-0379-410e-a602-187c3adb025e', 'media__1782227452490.pdf');
const bnsPdfPath = path.join(process.env.USERPROFILE, '.gemini', 'antigravity', 'brain', '1f486c85-0379-410e-a602-187c3adb025e', 'media__1782227452403.pdf');
const outputPath = path.join(__dirname, 'src', 'data', 'ipc_bns.js');

async function extractText(pdfPath) {
    console.log(`Extracting text from ${pdfPath}...`);
    try {
        const dataBuffer = fs.readFileSync(pdfPath);
        const data = await pdf(dataBuffer);
        return data.text;
    } catch (e) {
        console.error(`Error reading ${pdfPath}: ${e.message}`);
        return "";
    }
}

function extractPunishment(text) {
    const match = text.match(/shall be punished with.*?(?:\.|\n\n)/i);
    return match ? match[0].trim() : 'Refer to full text for punishment details.';
}

function cleanText(text) {
    return text.replace(/\n/g, ' ').replace(/\s{2,}/g, ' ').trim();
}

async function run() {
    console.log("Starting PDF extraction process. This may take a minute...");
    
    const ipcText = await extractText(ipcPdfPath);
    const bnsText = await extractText(bnsPdfPath);

    const ipcSections = [];
    const bnsSections = [];

    console.log("Parsing IPC...");
    const ipcRegex = /\n(\d+[A-Z]?)\.\s+([A-Z][^\.—-]+)[.—-]([\s\S]*?)(?=\n\d+[A-Z]?\.\s+[A-Z]|$)/g;
    let match;
    while ((match = ipcRegex.exec(ipcText)) !== null) {
        const num = match[1];
        const title = cleanText(match[2]);
        const desc = cleanText(match[3]);
        
        if (desc.length < 15 || desc.length > 5000) continue;

        ipcSections.push({
            id: `IPC-${num}`,
            number: num,
            act: 'IPC',
            title: title,
            category: 'Offences',
            description: desc,
            punishment: extractPunishment(desc),
            tags: ['ipc', 'law']
        });
    }
    console.log(`Parsed ${ipcSections.length} IPC sections.`);

    console.log("Parsing BNS...");
    const bnsRegex = /\n(\d+[A-Z]?)\.\s+([\s\S]*?)(?=\n\d+[A-Z]?\.\s+|$)/g;
    while ((match = bnsRegex.exec(bnsText)) !== null) {
        const num = match[1];
        const desc = cleanText(match[2]);

        if (desc.length < 15 || desc.length > 5000) continue;

        // Try to infer title from IPC if mapped, else use generic
        bnsSections.push({
            id: `BNS-${num}`,
            number: num,
            act: 'BNS',
            title: `BNS Section ${num}`, 
            category: 'Offences',
            description: desc,
            punishment: extractPunishment(desc),
            ipcEquivalent: `IPC Equivalent mapping applied in UI`,
            tags: ['bns', 'law'],
            newProvision: false
        });
    }
    
    console.log(`Parsed ${bnsSections.length} BNS sections.`);

    const jsContent = `// GENERATED IPC AND BNS DATABASE FROM PDFs
export const categories = ['All', 'Offences'];

export const ipcSections = ${JSON.stringify(ipcSections, null, 2)};

export const bnsSections = ${JSON.stringify(bnsSections, null, 2)};
`;

    fs.writeFileSync(outputPath, jsContent, 'utf8');
    console.log(`Successfully generated database at ${outputPath}`);
}

run();
