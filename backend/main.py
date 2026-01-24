import os
import json
import logging
from dotenv import load_dotenv
from fastapi import FastAPI, UploadFile, File, HTTPException, Body, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Union

from google import genai
from google.genai import types
from PIL import Image
import io
import fitz 

# --- Configuration ---
load_dotenv()
logging.basicConfig(level=logging.INFO)

# --- FastAPI App Initialization ---
app = FastAPI(
    title="Adaptive AI Learning System",
    description="An API for analyzing student performance and generating adaptive learning paths.",
    version="1.0.0"
)

# --- CORS Middleware ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Pydantic Models for Data Validation ---
class WeakConcept(BaseModel):
    concept: str = Field(..., description="The name of the concept.")
    reason: str = Field(..., description="Explanation of why this is a weak concept.")

class AnalysisResult(BaseModel):
    score: int = Field(..., description="The overall score from 0 to 100.")
    weak_concepts: List[WeakConcept] = Field(..., description="A list of concepts the student struggles with.")
    scope_of_improvement: str = Field(..., description="Detailed, bulleted advice on how to improve.")
    constructive_critique: str = Field(..., description="A single, concise sentence summarizing the feedback.")

class SyllabusNode(BaseModel):
    id: str
    title: str
    description: str
    topic: str

class Syllabus(BaseModel):
    nodes: List[SyllabusNode]

class QuizQuestion(BaseModel):
    question: str
    options: List[str]
    correct_answer: str
    explanation: str

# --- Gemini Model Configuration ---

generation_config = types.GenerateContentConfig(
    temperature=0.6,
    top_p=0.95,
    top_k=64,
    max_output_tokens=8192,
    response_mime_type="application/json",
    safety_settings=[
        types.SafetySetting(
            category="HARM_CATEGORY_HARASSMENT",
            threshold="BLOCK_MEDIUM_AND_ABOVE"
        ),
        types.SafetySetting(
            category="HARM_CATEGORY_HATE_SPEECH",
            threshold="BLOCK_MEDIUM_AND_ABOVE"
        ),
        types.SafetySetting(
            category="HARM_CATEGORY_SEXUALLY_EXPLICIT",
            threshold="BLOCK_MEDIUM_AND_ABOVE"
        ),
        types.SafetySetting(
            category="HARM_CATEGORY_DANGEROUS_CONTENT",
            threshold="BLOCK_MEDIUM_AND_ABOVE"
        ),
    ]
)

def get_gemini_client(api_key: str):
    return genai.Client(api_key=api_key)

# --- Helper Functions ---
def process_uploaded_file(file: UploadFile) -> List[Image.Image]:
    """Converts PDF or image files into a list of PIL Images."""
    images = []
    content = file.file.read()
    if file.content_type == "application/pdf":
        pdf_document = fitz.open(stream=content, filetype="pdf")
        for page_num in range(len(pdf_document)):
            page = pdf_document.load_page(page_num)
            pix = page.get_pixmap()
            img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
            images.append(img)
    elif file.content_type and file.content_type.startswith("image/"):
        images.append(Image.open(io.BytesIO(content)))
    else:
        # Fallback using filename if content_type is missing or unhandled
        filename = file.filename.lower() if file.filename else ""
        if filename.endswith(".pdf"):
             pdf_document = fitz.open(stream=content, filetype="pdf")
             for page_num in range(len(pdf_document)):
                page = pdf_document.load_page(page_num)
                pix = page.get_pixmap()
                img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
                images.append(img)
        elif filename.endswith((".jpg", ".jpeg", ".png", ".webp")):
             images.append(Image.open(io.BytesIO(content)))
        else:
             raise HTTPException(status_code=400, detail=f"Unsupported file type: {file.content_type or 'Unknown'}")
    return images


def get_json_from_response(response) -> Dict[str, Any]:
    """Extracts and parses JSON from a Gemini response."""
    try:
        # The response text should be a valid JSON string.
        return json.loads(response.text)
    except (json.JSONDecodeError, AttributeError) as e:
        logging.error(f"Failed to parse JSON from Gemini response: {e}\nResponse text: {getattr(response, 'text', 'N/A')}")
        raise HTTPException(status_code=500, detail="AI failed to generate valid JSON.")

# --- API Endpoints ---

import traceback

@app.get("/")
async def root():
    return {"message": "Adaptive AI Learning System Backend is Running!"}

@app.post("/analyze-performance", response_model=AnalysisResult)
async def analyze_performance(
    file: UploadFile = File(...),
    x_api_key: str = Header(...)
):
    """
    Analyzes an uploaded answer sheet (PDF/Image) and returns a structured performance review.
    """
    logging.info(f"Received file for analysis: {file.filename}")
    
    try:
        # Configure client with the provided key
        try:
            client = get_gemini_client(x_api_key)
        except Exception as e:
             logging.error(f"Model config error: {traceback.format_exc()}")
             raise HTTPException(status_code=401, detail="Invalid API Key")

        try:
            images = process_uploaded_file(file)
        except HTTPException as e:
            raise e
        except Exception as e:
            logging.error(f"Error processing file: {traceback.format_exc()}")
            raise HTTPException(status_code=500, detail="Failed to process the uploaded file.")

        system_prompt = """
        You are an expert educational evaluator. Be honest, strict, and truthful. Analyze the provided answer sheet images.
        Your task is to grade the paper, identify weaknesses, and provide a clear path for improvement.
        Return a single, minified JSON object with the following structure and nothing else:
        {
          "score": <integer, 0-100>,
          "weak_concepts": [
             {"concept": "<string, name of concept>", "reason": "<string, specific explanation of the error/gap found>"},
             {"concept": "<string>", "reason": "<string>"}
          ],
          "scope_of_improvement": "<string, a detailed but concise bulleted markdown list. Max 5 key points.>",
          "constructive_critique": "<string, a one-sentence summary>"
        }
        The 'scope_of_improvement' should be specific but CONCISE to ensure valid JSON output. Avoid writing simplified essays.
        For example, 'Redo problems 5 and 8, focusing on quadratic formulas'.
        """
        
        # handles list of contents (text + images)
        contents = [system_prompt] + images
        
        try:
            response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=contents,
                config=generation_config
            )
            json_response = get_json_from_response(response)
            return AnalysisResult(**json_response)
        except Exception as e:
            logging.error(f"Gemini API call failed: {traceback.format_exc()}")
            raise HTTPException(status_code=500, detail=f"An error occurred while communicating with the AI model: {e}")

    except HTTPException as e:
        raise e
    except Exception as e:
        logging.error(f"Unexpected error in analyze_performance: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail="Internal Server Error")


@app.post("/generate-syllabus", response_model=Syllabus)
async def generate_syllabus(
    data: Dict[str, Any] = Body(...),
    x_api_key: str = Header(...)
):
    """
    Generates a dynamic, remedial syllabus based on identified weaknesses.
    """
    input_weak_concepts = data.get("weak_concepts")
    scope_of_improvement = data.get("scope_of_improvement")

    if not input_weak_concepts or not scope_of_improvement:
        raise HTTPException(status_code=400, detail="Missing weak_concepts or scope_of_improvement.")
    
    # Extract strings if inputs are objects
    weak_concepts = []
    for item in input_weak_concepts:
        if isinstance(item, dict) and "concept" in item:
             weak_concepts.append(item["concept"])
        elif isinstance(item, str):
             weak_concepts.append(item)
        else:
             weak_concepts.append(str(item))

    try:
        client = get_gemini_client(x_api_key)
    except Exception as e:
         raise HTTPException(status_code=401, detail="Invalid API Key")

    system_prompt = f"""
    You are a curriculum designer. Based on the student's weak concepts and the provided improvement scope,
    create a 3-step remedial learning syllabus.
    The syllabus should be a JSON object representing a simple timeline graph.
    Return a single, minified JSON object with the structure:
    {{
      "nodes": [
        {{ "id": "step1", "title": "...", "description": "...", "topic": "<The core weak concept being addressed>" }},
        {{ "id": "step2", "title": "...", "description": "...", "topic": "<The core weak concept being addressed>" }},
        {{ "id": "step3", "title": "...", "description": "...", "topic": "<The core weak concept being addressed>" }}
      ]
    }}
    The title should be a short action (e.g., 'Review Foundational Theory').
    The description should be a concise 1-2 sentence explanation of the step.
    Base the content directly on these inputs:
    Weak Concepts: {weak_concepts}
    Scope of Improvement: {scope_of_improvement}
    """

    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=[system_prompt],
            config=generation_config
        )
        json_response = get_json_from_response(response)
        return Syllabus(**json_response)
    except Exception as e:
        logging.error(f"Gemini syllabus generation failed: {e}")
        raise HTTPException(status_code=500, detail="AI failed to generate a syllabus.")


@app.post("/generate-quiz", response_model=List[QuizQuestion])
async def generate_quiz(
    data: Dict[str, Any] = Body(...),
    x_api_key: str = Header(...)
):
    """
    Generates a 5-question MCQ quiz targeting the student's weak concepts.
    """
    input_weak_concepts = data.get("weak_concepts")
    if not input_weak_concepts:
        raise HTTPException(status_code=400, detail="Missing weak_concepts.")
        
    # Extract strings if inputs are objects
    weak_concepts = []
    for item in input_weak_concepts:
        if isinstance(item, dict) and "concept" in item:
             weak_concepts.append(item["concept"])
        elif isinstance(item, str):
             weak_concepts.append(item)
        else:
             weak_concepts.append(str(item))

    try:
        client = get_gemini_client(x_api_key)
    except Exception as e:
         raise HTTPException(status_code=401, detail="Invalid API Key")

    system_prompt = f"""
    You are a quiz master. Create a 5-question multiple-choice quiz (MCQ) to test a student's understanding
    of the following weak concepts: {", ".join(weak_concepts)}.
    The questions should be challenging but fair.
    Return a single, minified JSON array where each object has this exact structure:
    {{
      "question": "...",
      "options": ["...", "...", "...", "..."],
      "correct_answer": "...",
      "explanation": "..."
    }}
    Ensure the `correct_answer` is one of the strings from the `options` array.
    """
    
    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=[system_prompt],
            config=generation_config
        )
        json_response = get_json_from_response(response)
        return [QuizQuestion(**q) for q in json_response]
    except Exception as e:
        logging.error(f"Gemini quiz generation failed: {e}")
        raise HTTPException(status_code=500, detail="AI failed to generate a quiz.")
