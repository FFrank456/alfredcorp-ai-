import os
import httpx
from typing import List, Dict, Any
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

class SupabaseRESTClient:
    """Lightweight REST client for Supabase to bypass library installation issues on Python 3.14."""
    def __init__(self, url: str, key: str):
        self.url = url.rstrip('/')
        self.headers = {
            "apikey": key,
            "Authorization": f"Bearer {key}",
            "Content-Type": "application/json",
            "Prefer": "return=minimal"
        }

    def insert(self, table: str, data: Dict[str, Any]):
        """Insert a row into a table."""
        endpoint = f"{self.url}/rest/v1/{table}"
        with httpx.Client() as client:
            response = client.post(endpoint, headers=self.headers, json=data)
            response.raise_for_status()
            return response.json() if response.text else None

    def rpc(self, function_name: str, params: Dict[str, Any]):
        """Call a Postgres function (RPC)."""
        endpoint = f"{self.url}/rest/v1/rpc/{function_name}"
        with httpx.Client() as client:
            response = client.post(endpoint, headers=self.headers, json=params)
            response.raise_for_status()
            return response.json()

class RAGEngine:
    def __init__(self, collection_name: str = "documents"):
        self.openai_client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
        url: str = os.getenv("SUPABASE_URL")
        key: str = os.getenv("SUPABASE_KEY")
        self.supabase = SupabaseRESTClient(url, key)
        self.table_name = collection_name

    def get_embedding(self, text: str) -> List[float]:
        """Generate embedding using OpenAI."""
        text = text.replace("\n", " ")
        return self.openai_client.embeddings.create(input=[text], model="text-embedding-3-small").data[0].embedding

    def add_documents(self, documents: List[str], ids: List[str], metadatas: List[Dict] = None):
        """Add documents and their embeddings to Supabase."""
        for i, doc in enumerate(documents):
            embedding = self.get_embedding(doc)
            data = {
                "content": doc,
                "metadata": metadatas[i] if metadatas else {},
                "embedding": embedding
            }
            self.supabase.insert(self.table_name, data)

    def query(self, user_query: str, n_results: int = 3) -> str:
        """Query Supabase using vector similarity and generate response using OpenAI."""
        query_embedding = self.get_embedding(user_query)
        
        # Call the RPC function defined in Supabase
        rpc_params = {
            "query_embedding": query_embedding,
            "match_threshold": 0.5,
            "match_count": n_results,
        }
        
        try:
            results = self.supabase.rpc("match_documents", rpc_params)
        except Exception as e:
            print(f"Error querying Supabase: {e}")
            results = []
        
        context = "\n".join([res['content'] for res in results]) if results else "No hay información específica disponible en la base de datos de AlfredCorp."
        
        prompt = f"""
        Eres un asistente experto en gestión de maquinaria y sensores para AlfredCorp. 
        Utiliza el siguiente contexto para responder la pregunta del usuario de forma profesional.
        
        Contexto:
        {context}
        
        Pregunta del usuario:
        {user_query}
        
        Respuesta:
        """
        
        chat_response = self.openai_client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": "Eres un asistente experto para AlfredCorp, especializado en maquinaria pesada y gestión de flota."},
                {"role": "user", "content": prompt}
            ]
        )
        
        return chat_response.choices[0].message.content

if __name__ == "__main__":
    engine = RAGEngine()
    # Initial data ingestion to verify connection
    # engine.add_documents(
    #     documents=["Prueba de conexión a Supabase de AlfredCorp."],
    #     ids=["test_1"]
    # )
    # print("Connection test complete.")
