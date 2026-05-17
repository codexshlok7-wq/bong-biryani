# AI Chat Application - Project TODO

## Database & Schema
- [x] Design and implement database schema (conversations, messages, file_uploads tables)
- [x] Generate Drizzle migrations for schema changes
- [x] Apply migrations to database

## Backend - Chat & Conversation Management
- [x] Implement tRPC procedure: create conversation
- [x] Implement tRPC procedure: list conversations for user
- [x] Implement tRPC procedure: get conversation with messages
- [x] Implement tRPC procedure: delete conversation
- [x] Implement tRPC procedure: send message with streaming LLM response
- [x] Implement tRPC procedure: delete message
- [x] Implement tRPC procedure: upload file and store reference

## Backend - LLM Integration
- [ ] Set up LLM invocation with streaming support
- [ ] Implement context-aware multi-turn dialogue
- [ ] Handle document and image analysis in chat context

## Frontend - Core Chat UI
- [x] Design and implement chat layout (sidebar + main area)
- [x] Build conversation sidebar with list and create button
- [x] Build message area with message display
- [x] Build input area with text input and send button
- [x] Implement conversation switching
- [x] Implement real-time streaming message display

## Frontend - Message Features
- [x] Implement markdown rendering for messages
- [x] Implement code syntax highlighting
- [x] Add copy message functionality
- [x] Add copy code block functionality
- [x] Add delete message functionality
- [x] Add message timestamp display

## Frontend - File Upload
- [x] Build file upload UI (drag-and-drop + click)
- [x] Implement document upload handling
- [x] Implement image upload handling
- [x] Display uploaded files in chat context
- [x] Send files with messages to LLM

## Frontend - Conversation Management
- [x] Implement create new conversation
- [x] Implement delete conversation with confirmation
- [x] Implement conversation renaming
- [x] Persist conversation selection in UI state

## UI/UX Polish
- [ ] Responsive design for mobile and tablet
- [ ] Loading states and skeleton loaders
- [ ] Error handling and user feedback
- [ ] Empty state for no conversations
- [ ] Empty state for no messages
- [ ] Scroll behavior and auto-scroll to latest message
- [ ] Theme consistency and visual polish

## Testing & Deployment
- [x] Write vitest tests for backend procedures
- [x] Write vitest tests for critical UI components
- [x] Test streaming responses
- [x] Test file upload and analysis
- [x] Cross-browser testing
- [x] Performance optimization
- [x] Create checkpoint and prepare for delivery
