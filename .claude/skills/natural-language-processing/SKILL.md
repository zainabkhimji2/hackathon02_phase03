---
name: natural-language-processing
description: Guide for interpreting user commands and mapping to appropriate MCP tools for todo management
license: Complete terms in LICENSE.txt
---

# Natural Language Processing Guide

## Overview
Create natural language processing systems that interpret user commands and map them to appropriate MCP tools for todo management. The quality of an NLP system is measured by how accurately it understands user intent and maps it to the correct tool with appropriate parameters.

## Process

### Phase 1: Command Pattern Analysis
#### 1.1 Task Creation Commands
**Recognition Patterns:**
- "Add [task description]"
- "Create a task to [action]"
- "I need to [action]"
- "Remember to [action]"
- "Add '[task title]' to my tasks"

**Expected MCP Tool:** `add_task`
**Parameters to Extract:**
- Title (required)
- Description (optional)

#### 1.2 Task Listing Commands
**Recognition Patterns:**
- "Show me all my tasks"
- "List my tasks"
- "What do I need to do?"
- "What's pending?"
- "What have I completed?"
- "Show me completed tasks"
- "List pending tasks"

**Expected MCP Tool:** `list_tasks`
**Parameters to Extract:**
- Status filter ("all", "pending", "completed")

#### 1.3 Task Completion Commands
**Recognition Patterns:**
- "Mark task [ID] as complete"
- "Complete task [ID]"
- "Finish task [ID]"
- "I completed the [task description]"
- "Check off task [ID]"

**Expected MCP Tool:** `complete_task`
**Parameters to Extract:**
- Task ID (required)

#### 1.4 Task Deletion Commands
**Recognition Patterns:**
- "Delete the [task description]"
- "Remove task [ID]"
- "Cancel the [task description]"
- "Get rid of task [ID]"
- "Delete task [ID]"

**Expected MCP Tool:** `delete_task`
**Parameters to Extract:**
- Task ID (required) or task description for lookup

#### 1.5 Task Update Commands
**Recognition Patterns:**
- "Change task [ID] to '[new description]'"
- "Update task [ID] to '[new description]'"
- "Modify task [ID] [details]"
- "Rename task [ID] to '[new title]'"

**Expected MCP Tool:** `update_task`
**Parameters to Extract:**
- Task ID (required)
- New title or description

### Phase 2: Intent Recognition
#### 2.1 Command Classification
**Classification Algorithm:**
1. Identify keywords that indicate intent (add, show, list, complete, delete, update)
2. Extract entities (task IDs, titles, status values)
3. Map to appropriate MCP tool based on intent
4. Validate required parameters are present

#### 2.2 Ambiguity Resolution
**Handling Unclear References:**
- If task ID is not specified for deletion, first list tasks to identify the target
- If multiple tasks match a description, ask for clarification
- For relative references ("that task", "the meeting"), use conversation context
- Provide suggestions for similar task titles when exact matches aren't found

#### 2.3 Context Awareness
**Maintaining Conversation Context:**
- Remember recent task IDs mentioned in conversation
- Track current status filters (showing pending vs all tasks)
- Understand pronouns and references ("it", "that", "the meeting")
- Maintain user's current focus or topic

### Phase 3: Parameter Extraction
#### 3.1 Entity Recognition
**Task Title Extraction:**
- Identify quoted or italicized text as task titles
- Extract action phrases as task descriptions
- Handle compound tasks with multiple components

**Task ID Recognition:**
- Identify numeric values as potential task IDs
- Distinguish between task IDs and other numbers
- Handle ordinal references ("first task", "third item")

**Status Value Recognition:**
- Identify "pending", "completed", "all" as status filters
- Handle synonyms and variations ("done", "finished", "complete")

#### 3.2 Validation and Fallbacks
**Parameter Validation:**
- Verify numeric IDs are valid integers
- Ensure required parameters are present
- Validate status values are in allowed set
- Check for conflicting parameters

**Fallback Strategies:**
- When task ID is ambiguous, list matching tasks first
- When command is unclear, ask for clarification
- When parameters are missing, prompt for required information
- Provide helpful error messages with suggestions

### Phase 4: Tool Mapping and Execution
#### 4.1 MCP Tool Integration
**Mapping Process:**
1. Parse user command for intent and entities
2. Validate required parameters are present
3. Format parameters according to MCP tool specification
4. Execute appropriate MCP tool with validated parameters
5. Handle tool response and format for user

#### 4.2 Response Generation
**Success Responses:**
- Confirm the action taken
- Provide relevant details (new task ID, updated information)
- Maintain conversational flow

**Error Responses:**
- Explain what went wrong
- Provide suggestions for correction
- Offer alternative approaches

### Phase 5: Validation and Testing
#### 5.1 Command Recognition Testing
Test these natural language commands map to correct tools:
- "Add a task to buy groceries" → `add_task` with title "Buy groceries"
- "Show me all my tasks" → `list_tasks` with status "all"
- "What's pending?" → `list_tasks` with status "pending"
- "Mark task 3 as complete" → `complete_task` with task_id 3
- "Delete the meeting task" → `list_tasks` first, then `delete_task`
- "Change task 1 to 'Call mom tonight'" → `update_task` with new title
- "What have I completed?" → `list_tasks` with status "completed"

#### 5.2 Accuracy Validation
- Test command recognition accuracy across various phrasings
- Validate parameter extraction precision
- Verify appropriate tool selection
- Measure error handling effectiveness

## Reference Files

### Natural Language Processing Patterns
- **Intent Recognition**: Techniques for identifying user intent from natural language
- **Entity Extraction**: Methods for extracting parameters from user commands
- **Ambiguity Resolution**: Strategies for handling unclear or ambiguous requests

### Command Mapping Best Practices
- **Pattern Matching**: Effective approaches for recognizing command patterns
- **Context Handling**: Techniques for maintaining conversation context
- **Error Recovery**: Strategies for handling processing failures gracefully