import os
import sys
import base64
import json
import asyncio
from dotenv import load_dotenv
from emergentintegrations.llm.chat import LlmChat, UserMessage, ImageContent

load_dotenv()

class PrescriptionAnalyzer:
    def __init__(self):
        self.api_key = os.getenv("EMERGENT_LLM_KEY")
        if not self.api_key:
            raise ValueError("EMERGENT_LLM_KEY not found in environment variables")
    
    async def analyze_prescription(self, image_base64):
        """
        Analyze prescription image using GPT-5.2 vision
        """
        try:
            # Initialize chat with system message
            chat = LlmChat(
                api_key=self.api_key,
                session_id=f"prescription-{os.urandom(8).hex()}",
                system_message="""You are a medical AI assistant specialized in analyzing prescriptions. 
Your task is to:
1. Extract all medicine names from the prescription
2. Identify dosage and frequency for each medicine
3. Provide brief information about each medicine
4. List potential side effects
5. Check for drug interactions if multiple medicines are prescribed
6. Provide safety warnings if any

Return the analysis in a structured JSON format."""
            ).with_model("openai", "gpt-5.2")
            
            # Create image content
            image_content = ImageContent(image_base64=image_base64)
            
            # Create user message with image
            user_message = UserMessage(
                text="""Please analyze this prescription image and provide:
1. List of all medicines with their dosage and frequency
2. Brief description of each medicine and its purpose
3. Common side effects for each medicine
4. Any potential drug interactions
5. Important warnings or precautions
6. Recommended timing for taking medicines

Format your response as a JSON object with the following structure:
{
  "medicines": [
    {
      "name": "Medicine Name",
      "dosage": "Dosage information",
      "frequency": "How often to take",
      "duration": "How long to take",
      "purpose": "What it's used for",
      "sideEffects": "Common side effects",
      "interactions": "Potential interactions"
    }
  ],
  "warnings": ["List of important warnings"],
  "recommendations": ["List of recommendations"],
  "summary": "Overall summary of the prescription"
}""",
                file_contents=[image_content]
            )
            
            # Send message and get response
            response = await chat.send_message(user_message)
            
            # Parse JSON response
            try:
                # Extract JSON from response (handle both direct JSON and wrapped responses)
                response_text = response.strip()
                if "```json" in response_text:
                    json_start = response_text.find("```json") + 7
                    json_end = response_text.find("```", json_start)
                    response_text = response_text[json_start:json_end].strip()
                elif "```" in response_text:
                    json_start = response_text.find("```") + 3
                    json_end = response_text.find("```", json_start)
                    response_text = response_text[json_start:json_end].strip()
                
                analysis_data = json.loads(response_text)
                return {
                    "success": True,
                    "analysis": analysis_data
                }
            except json.JSONDecodeError as e:
                # If JSON parsing fails, return raw response
                return {
                    "success": True,
                    "analysis": {
                        "medicines": [],
                        "warnings": ["Unable to parse structured data"],
                        "recommendations": [],
                        "summary": response
                    }
                }
                
        except Exception as e:
            return {
                "success": False,
                "error": str(e)
            }

async def main():
    """
    CLI interface for prescription analyzer
    """
    if len(sys.argv) < 2:
        print(json.dumps({"success": False, "error": "No image data provided"}))
        sys.exit(1)
    
    image_base64 = sys.argv[1]
    
    analyzer = PrescriptionAnalyzer()
    result = await analyzer.analyze_prescription(image_base64)
    
    # Output as JSON to stdout
    print(json.dumps(result))

if __name__ == "__main__":
    asyncio.run(main())
