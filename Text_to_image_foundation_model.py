import gradio as gr
import pandas as pd
from diffusers import StableDiffusionPipeline
import torch

# 1. Load dataset
df = pd.read_csv("zoo2expno_3.csv")

# 2. Load fast model (FP16 for speed)
model_id = "stabilityai/stable-diffusion-2-1"
pipe = StableDiffusionPipeline.from_pretrained(model_id, torch_dtype=torch.float16)
pipe = pipe.to("cuda" if torch.cuda.is_available() else "cpu")

# 3. Function to generate prompt from dataset row
def get_prompt(animal_name, style):
    row = df[df.iloc[:, 0] == animal_name].iloc[0]  # first col is name
    description = ", ".join([f"{col}: {row[col]}" for col in df.columns[1:]])
    return f"{style} style image of {animal_name}, {description}"

# 4. Function for Gradio
def generate_image(animal_name, style):
    prompt = get_prompt(animal_name, style)
    image = pipe(prompt, num_inference_steps=20).images[0]
    return image

# 5. Gradio UI
with gr.Blocks() as demo:
    gr.Markdown("## 🖼 Prompt-to-Image from Zoo Dataset")
    with gr.Row():
        animal_dropdown = gr.Dropdown(choices=df.iloc[:, 0].tolist(), label="Choose an Animal")
        style_text = gr.Textbox(label="Style (e.g. cartoon, photorealistic, watercolor)", value="photorealistic")
    output_image = gr.Image(type="pil")
    btn = gr.Button("Generate Image")

    btn.click(fn=generate_image, inputs=[animal_dropdown, style_text], outputs=output_image)

demo.launch()
