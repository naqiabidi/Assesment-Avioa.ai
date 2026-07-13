# LangGraph AI Agent Directory

This folder holds the LangGraph state machine definitions, prompt templates, agent runner orchestrators, and tool registrations.

Structure:
- `graph.py`: Builds the state nodes, conditional edges, and compiles the agent graph.
- `tools.py`: Defines callback functions and tools the LLM can invoke (e.g. database lookups).
- `prompts.py`: Systems instructions and contextual reasoning prompts.
- `state.py`: Defines the context structure passed across nodes.
- `agent.py`: Exposes a unified client invoke/stream wrapper.
