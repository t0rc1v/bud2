## roles
- admin, teacher, student

## admin
1. create grades
2. create grade subjects
3. create topics - from syllabus or textbook
4. upload material to topic - notes/yt/audio?/image
- provide description of uploaded material for AI 
- if resource is added to chat, the following is provided to the AI:
    - resource schema: title, description, url, type(will determine rendering)
    - rendering done for the 4 types of resources

## teacher
1. view grades
2. view grade subjects
3. view subject topics
4. view topic resources
5. add `my_learners`: require email
6. AI chat
- AI tools: web_search, memory
- AI artifacts: quiz

### my_learners
- when a teacher creates a `my_learners` list which will enable them to easily monitor and reference details about their learners. for example weak areas

## student
- same as teacher without add `my_learners`


---

## AI
- AI chat powered by ai-sdk
- context from resources can be added to chat
- AI has tool for web search and memory(saved in the database)
- Memory tool can save structured data. for example, a teacher can upload a file with subject results which they would like to save for future reference of their learners
- AI will use resource url to read contents of reference resource material
- tools for calling db functions. for example a teacher can message AI to create a notification for their learners

---

