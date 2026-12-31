<a name="overview"></a>
<img src="docs/readme-hero.svg" width="100%" alt="BrainBuzz · Quiz experience · React · TypeScript · Supabase">

<p align="center"><a href="https://brain-buzzz.netlify.app"><strong>Live demo ↗</strong></a> &nbsp; ✦ &nbsp; <a href="https://sahil-ali-java-portfolio.compassionatehorn32.chatgpt.site"><strong>Portfolio ↗</strong></a> &nbsp; ✦ &nbsp; <a href="https://www.linkedin.com/in/sahilansari0002/"><strong>LinkedIn ↗</strong></a></p>

**BrainBuzz** · BrainBuzz groups quizzes by age and difficulty. Follow one round from player sign-in through level selection to the result screen.

| Explore | What to look for |
| :--- | :--- |
| [`App.tsx`](src/App.tsx) | Inspect the screen transitions. |
| [`mediumQuestions.ts`](src/data/questions/mediumQuestions.ts) | Read a sample question set. |
| [`quotes.ts`](src/data/quotes.ts) | Find the messages used in the game. |

## Run locally

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` for your own Supabase project in a local environment file. Use a browser-safe key. The tables and access policies must also exist in that project.

```sh
git clone https://github.com/sahilansari0002/BrainBuzz.git
cd BrainBuzz
npm ci
npm run dev
```

Open the local URL printed by the development server. Use `npm run build` for a production build.

<a href="https://www.linkedin.com/in/sahilansari0002/"><img src="docs/readme-connect.svg" width="100%" alt="Connect with Sahil Ali on LinkedIn"></a>
