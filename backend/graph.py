import os
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langgraph.graph import StateGraph, END, START, MessagesState
from langgraph.checkpoint.memory import InMemorySaver

load_dotenv()

model_name = os.getenv("GROQ_MODEL")
llm = ChatGroq(model=model_name, groq_api_key=os.getenv("GROQ_API_KEY"))

## main node
def chatbot(state: MessagesState):
    respone = llm.invoke(state["messages"])
    return {"messages": [respone]}

builder = StateGraph(MessagesState)
builder.add_node("chatbot", chatbot)
builder.add_edge(START, "chatbot")
builder.add_edge("chatbot", END)

graph = builder.compile(checkpointer=InMemorySaver())

if __name__ == "__main__":
    config = {"configurable": {"thread_id": "1"}}

    while True:
        user_input = input("You: ")
        if user_input.lower() in ["exit", "quit"]:
            break

        result = graph.invoke({"messages": [("user", user_input)]}, config)
        print("Bot:", result["messages"][-1].content)