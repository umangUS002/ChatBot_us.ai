import json
from fastapi import FastAPI
from fastapi.responses import StreamingResponse
from schemas import ChatRequest, ChatResponse
from graph import graph
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    config = {"configurable": {"thread_id": request.thread_id}}
    result = graph.invoke({"messages": [("user", request.message)]}, config)
    reply = result["messages"][-1].content
    return ChatResponse(reply=reply, thread_id=request.thread_id)
    
@app.post("/chat/stream")
async def chat_stream(request: ChatRequest):
    config = {"configurable": {"thread_id": request.thread_id}}

    async def event_generator():
        async for chunk, metadata in graph.astream(
            {"messages": [("user", request.message)]},
            config,
            stream_mode="messages",
        ):
            if chunk.content:
                yield f"data: {json.dumps({'token': chunk.content})}\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")