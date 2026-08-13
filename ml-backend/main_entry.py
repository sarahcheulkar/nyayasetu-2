import gradio as gr
from fastapi import FastAPI
import os

# ZeroGPU trigger workaround
try:
    import spaces
    @spaces.GPU
    def dummy_gpu():
        return "ZeroGPU Active"
except Exception:
    def dummy_gpu():
        return "ZeroGPU Mock Active (CPU Mode)"

# Create a simple Gradio interface for Hugging Face to load
with gr.Blocks() as demo:
    gr.Markdown("# ⚖️ NyayaSetu ML API Backend")
    gr.Markdown("This Hugging Face Space hosts the machine learning backend for NyayaSetu.")
    
    with gr.Row():
        btn = gr.Button("Verify ZeroGPU Status")
        out = gr.Textbox(label="Status")
    
    btn.click(fn=dummy_gpu, outputs=out)

# Patch Gradio App creation to inject our FastAPI routes
original_create_app = gr.routes.App.create_app

def patched_create_app(*args, **kwargs):
    gradio_app = original_create_app(*args, **kwargs)
    
    # Import and register our FastAPI legal endpoints directly on the Gradio app
    try:
        from app.api.routes import router
        gradio_app.include_router(router, prefix="/api/v1")
        print("[NyayaSetu] Legal API routes mounted successfully on Gradio App!")
    except Exception as e:
        print(f"[NyayaSetu] Failed to mount API routes: {e}")
        
    return gradio_app

gr.routes.App.create_app = patched_create_app

# Start the Gradio blocks app on port 7860 (Hugging Face default)
# This will block and keep the web server listening indefinitely
if __name__ == "__main__":
    demo.queue().launch(server_name="0.0.0.0", server_port=7860)
