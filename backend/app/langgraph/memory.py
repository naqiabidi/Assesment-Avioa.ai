from langgraph.checkpoint.memory import MemorySaver

"""
Memory Saver checkpointer configuration for LangGraph conversation state persistence.
"""

# In-memory thread checkpoint saver
memory_checkpointer = MemorySaver()
