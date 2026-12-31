<a name="overview"></a>
<img src="docs/readme-hero.svg" width="100%" alt="BrainBuzz · Quiz experience · React · TypeScript · Supabase">

<p align="center"><a href="https://brainbuzzzz.netlify.app"><strong>Live demo ↗</strong></a> &nbsp; ✦ &nbsp; <a href="https://sahil-ali-java-portfolio.compassionatehorn32.chatgpt.site"><strong>Portfolio ↗</strong></a> &nbsp; ✦ &nbsp; <a href="https://www.linkedin.com/in/sahilansari0002/"><strong>LinkedIn ↗</strong></a></p>

**BrainBuzz** · BrainBuzz groups quizzes by age and difficulty. Follow one round from player sign-in through level selection to the result screen.

| Explore | What to look for |
| :--- | :--- |
| [`App.tsx`](src/App.tsx) | Inspect the screen transitions. |
| [`mediumQuestions.ts`](src/data/questions/mediumQuestions.ts) | Read a sample question set. |
| [`quotes.ts`](src/data/quotes.ts) | Find the messages used in the game. |

## Run locally

To use a separate development database, set `VITE_BRAINBUZZ_URL` and `VITE_BRAINBUZZ_PUBLISHABLE_KEY` together, apply the SQL migration in `supabase/migrations`, enable email sign-up and allow the application origin in Auth redirect settings. The deployed app uses the public browser configuration in `src/lib/supabase.ts`. Never put a service role key in the client.

```sh
git clone https://github.com/sahilansari0002/BrainBuzz.git
cd BrainBuzz
npm ci
npm run dev
```

Open the local URL printed by the development server. Use `npm run build` for a production build.

<a href="https://www.linkedin.com/in/sahilansari0002/"><img src="docs/readme-connect.svg" width="100%" alt="Connect with Sahil Ali on LinkedIn"></a>
