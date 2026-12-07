# Resume chat

A chat-style page that answers questions about Kumar Desai's work experience (Next.js, static export).

Answers are matched by keyword from `data/profile.json` in the browser. There is no AI service, API key or server.

    npm install
    npm run dev          # http://localhost:3000/resume-chat/
    npm test
    npm run test:report
    npm run build        # writes the site to out/

To update the facts:

    node scripts/build-profile.cjs /path/to/portfolio/src/content
