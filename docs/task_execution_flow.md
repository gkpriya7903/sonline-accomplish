# Task Execution Flow Architecture

This document explains the end-to-end process of how tasks are uploaded, processed, and executed within the Accomplish agent application. The architecture relies on an Electron frontend communicating with an underlying Node.js backend (`agent-core`), which manages tasks and spawns the `opencode-ai` engine.

## 1. Task Submission (Frontend to Main Process)
When a user types a prompt and submits a task in the UI, the React frontend calls an Electron IPC (Inter-Process Communication) method like [window.electron.startTask(config)](file:///d:/CAP_AI/sonline_project01/accomplish/apps/desktop/src/preload/index.ts).

**File Handling This:**
- [apps/desktop/src/main/ipc/handlers.ts](file:///d:/CAP_AI/sonline_project01/accomplish/apps/desktop/src/main/ipc/handlers.ts#L145) (Search for `handle('task:start')`)
  
**Process:**
- The IPC main process listens on the `'task:start'` channel via [handle('task:start')](file:///d:/CAP_AI/sonline_project01/accomplish/apps/desktop/src/main/ipc/handlers.ts#L145).
- It validates the task configuration (prompt, selected model, etc.) via the [validateTaskConfig](file:///d:/CAP_AI/sonline_project01/accomplish/packages/agent-core/src/utils/task-validation.ts#L11) function to ensure inputs are correct before proceeding.
- It verifies that an AI Provider is correctly configured and initialized (`storage.hasReadyProvider()`) by checking the API keys in your settings. See [hasReadyProvider()](file:///d:/CAP_AI/sonline_project01/accomplish/packages/agent-core/src/storage/repositories/providerSettings.ts#L167).
- It generates a unique `taskId` and an initial user `TaskMessage`, saving them directly to the local `StorageAPI`.
- It dynamically generates a concise task summary in the background so you can identify the conversation in the UI.
- Finally, it constructs the `TaskCallbacks` and hands the configuration over to the `TaskManager`.

## 2. Bridging Events (Task Callbacks)
To ensure the UI updates in real-time as the agent "thinks" or uses tools, the backend maps agent events back to corresponding IPC messages.

**File Handling This:**
- [apps/desktop/src/main/ipc/task-callbacks.ts](file:///d:/CAP_AI/sonline_project01/accomplish/apps/desktop/src/main/ipc/task-callbacks.ts#L45)

**Process:**
- The function [createTaskCallbacks](file:///d:/CAP_AI/sonline_project01/accomplish/apps/desktop/src/main/ipc/task-callbacks.ts#L45) returns an object containing callbacks like `onProgress`, `onBatchedMessages`, `onToolCallComplete`, `onComplete`, and `onError`.
- When an event occurs, it leverages [forwardToRenderer](file:///d:/CAP_AI/sonline_project01/accomplish/apps/desktop/src/main/ipc/task-callbacks.ts#L55) to relay the payload. This is what tells the UI to update the chat stream text, show thinking/progress indicators, or prompt you for file permissions.
- It also persists changes using the global `Storage` singleton (e.g., `storage.updateTaskStatus()`) so data isn't lost if the app restarts.

## 3. Orchestrating the Task Queue (TaskManager)
The central manager of tasks in the `agent-core` package. It ensures tasks are executed correctly and maintains limits on concurrent executions.

**File Handling This:**
- [packages/agent-core/src/internal/classes/TaskManager.ts](file:///d:/CAP_AI/sonline_project01/accomplish/packages/agent-core/src/internal/classes/TaskManager.ts#L102)

**Process:**
- Receives the start instruction via [taskManager.startTask()](file:///d:/CAP_AI/sonline_project01/accomplish/packages/agent-core/src/internal/classes/TaskManager.ts#L102).
- Checks if the maximum concurrent task limit (e.g., executing multiple AI chats) is reached. If it is, the task becomes a `QueuedTask`; otherwise, it begins execution immediately.
- The [executeTask](file:///d:/CAP_AI/sonline_project01/accomplish/packages/agent-core/src/internal/classes/TaskManager.ts#L148) method invokes [buildCliArgs()](file:///d:/CAP_AI/sonline_project01/accomplish/packages/agent-core/src/opencode/config-generator.ts) to construct the exact CLI arguments needed to launch the underlying AI CLI engine (`OpenCode`).
- It initiates an instance of `OpenCodeAdapter` and binds the UI callbacks to the adapter's event listeners.

## 4. Executing the CLI (OpenCode Adapter)
This component is responsible for interfacing with the actual AI logic, which runs as an isolated command-line process.

**File Handling This:**
- [packages/agent-core/src/internal/classes/OpenCodeAdapter.ts](file:///d:/CAP_AI/sonline_project01/accomplish/packages/agent-core/src/internal/classes/OpenCodeAdapter.ts#L172)

**Process:**
- The adapter spawns a new `node-pty` (pseudo-terminal) process running the `opencode-ai` command with the generated arguments via [OpenCodeAdapter.startTask](file:///d:/CAP_AI/sonline_project01/accomplish/packages/agent-core/src/internal/classes/OpenCodeAdapter.ts#L172).
- A `StreamParser` continually reads the `stdout` and `stderr` streams of this process.
- As the AI executes, it outputs logs or structured JSON-RPC messages (e.g., starting a tool, reading a file, outputting text). The parser filters and structures these raw terminal strings into objects.
- The adapter emits these as strictly-typed Node.js events (`'message'`, `'tool-use'`, `'progress'`).
- The `TaskManager` bridges these events back to the `TaskCallbacks` to update the frontend.

## 5. Completion and Cleanup
When the task resolves or is cancelled by the user:
- The `opencode-ai` CLI process naturally exits.
- The [OpenCodeAdapter.handleProcessExit](file:///d:/CAP_AI/sonline_project01/accomplish/packages/agent-core/src/internal/classes/OpenCodeAdapter.ts#L671) method catches the termination code.
- It fires `onComplete` (or `onError` if it crashed).
- `TaskCallbacks` receives this event, updates the final `StorageAPI` status to `'success'` or `'failed'`, and clears any pending `TodoItems`.
- The renderer receives the final IPC signal to unlock the UI for the next interaction.

## 6. Agent Identity and "Thinking" (The LLM)
When you upload an input (prompt), you are interacting with an agent defined in the core system as **"Accomplish"**. 
Here is exactly how the reasoning mechanism "thinks":
- **The API Key:** When you update your API Key (e.g., Anthropic or OpenAI), you are providing the authentication required to communicate with a Large Language Model (LLM) hosted in the cloud (like Claude 3.5 Sonnet). 
- **The System Prompt:** Before the task starts, the `TaskManager` generates a massive hidden set of instructions (the "System Prompt"). See [ACCOMPLISH_SYSTEM_PROMPT_TEMPLATE](file:///d:/CAP_AI/sonline_project01/accomplish/packages/agent-core/src/opencode/config-gednerator.ts#L121). This prompt tells the LLM: *"You are Accomplish. Here are the tools you can use. Think step-by-step to fulfill the user's request."*
- **The Reasoning Loop:** The `opencode-ai` CLI sends your input and the system prompt to the LLM using your API key. The LLM responds with a "thought" (reasoning about what to do next) and a "tool call" (an action to take, like opening a file or browsing the web). This repeats in a loop until the goal is finished.

## 7. Browser Interaction (dev-browser-mcp)
The agent does not browse the web magically; it uses a dedicated internal server called the `dev-browser-mcp` (Model Context Protocol) to interact with the web. This server leverages **Playwright** under the hood to control a real Chromium browser programmatically. You can view the entry point here: [mcp-tools/dev-browser-mcp/src/index.ts](file:///d:/CAP_AI/sonline_project01/accomplish/packages/agent-core/mcp-tools/dev-browser-mcp/src/index.ts).

When the agent decides it needs to browse the web to fill out data based on your input, the following sequential loop takes place:
1. **Opening a Link:** The LLM issues a specific tool call named `browser_navigate`. The `OpenCodeAdapter` intercepts this and forwards it to the MCP server. The server uses Playwright APIs like [`page.goto(fullUrl)`](file:///d:/CAP_AI/sonline_project01/accomplish/packages/agent-core/mcp-tools/dev-browser-mcp/src/index.ts#L2569) to open the link in the background.
2. **Reading the Page:** The browser tool (`browser_snapshot` / `browser_get_text`) captures the accessibility tree (DOM structure) and screenshots of the page and feeds this back into the LLM context. This allows the AI agent to "see" the page elements, text boxes, buttons, and their internal coordinates/IDs.
3. **Filling Data (Inputs):** The LLM looks at the input parameters you provided in your original prompt, matches them intelligently against the text fields it sees on the structural page tree, and issues another tool call (such as `browser_type`). The MCP server executes this using Playwright's native typing events (like `page.keyboard.type()` or `page.fill()`).
4. **Clicking:** Similarly, to submit a form, the LLM calls `browser_click` targeting a specific element ID or screen coordinate, which delegates to Playwright methods like [`page.click(selector)`](file:///d:/CAP_AI/sonline_project01/accomplish/packages/agent-core/mcp-tools/dev-browser-mcp/src/index.ts#L2805).

In summary, your local desktop architecture handles orchestration and state, your **API key** powers the LLM's brain in the cloud computing the "thoughts", and the **dev-browser-mcp (Playwright)** acts as the agent's virtual hands and eyes on the dynamic web.

---
### Detailed Workflow Diagram
```mermaid
sequenceDiagram
    autonumber
    actor User as User Form input
    participant UI as React Frontend
    participant IPC as IPC Handlers
    participant Callback as TaskCallbacks
    participant TM as TaskManager
    participant OCA as OpenCodeAdapter
    participant CLI as opencode-ai CLI
    participant API as LLM Cloud API (Claude,
     OpenAI)
    participant MCP as dev-browser-mcp (Playwright)

    User->>UI: Types Prompt & Clicks "Submit"
    UI->>IPC: window.electron.startTask(config)
    
    rect rgb(200, 220, 240)
        Note right of IPC: Local Initialization Phase
        IPC->>IPC: validateTaskConfig()
        IPC->>IPC: storage.hasReadyProvider() (Checks API Keys)
        IPC->>Callback: createTaskCallbacks()
        IPC->>TM: taskManager.startTask()
        TM->>TM: buildCliArgs() for opencode-ai
        TM->>OCA: openCodeAdapter.startTask()
    end

    OCA->>CLI: node-pty spawn (opencode-ai)
    CLI->>MCP: Initializes MCP servers (including browser)
    
    rect rgb(240, 220, 200)
        Note right of CLI: LLM "Reasoning & Action" Loop
        loop Until Goal Completed
            CLI->>API: Sends Prompt + System Context via API Key
            API-->>CLI: Returns LLM Response (Thought + Tool Call)
            
            alt If Tool Call is Browser Action
                CLI->>MCP: E.g., browser_navigate(url)
                MCP->>MCP: Playwright executes page.goto()
                MCP-->>CLI: Returns DOM Snapshot & Status
            else If Tool Call is Typing/Clicking
                CLI->>MCP: E.g., browser_click(selector)
                MCP->>MCP: Playwright executes page.click()
                MCP-->>CLI: Action Result
            end
            
            CLI-->>OCA: Streams activity via JSON over stdout
            OCA-->>TM: Emits Node.js events ('message' / 'tool-use')
            TM-->>Callback: Relays to callbacks.onProgress / onBatchedMessages
            Callback-->>UI: IPC `forwardToRenderer` (UI Updates Live!)
        end
    end
    
    CLI-->>OCA: Process Exit (0)
    OCA-->>TM: emit 'complete'
    TM-->>Callback: onComplete(result)
    Callback-->>UI: 'task:update' (complete)
    UI-->>User: Displays Finished Goal
```
