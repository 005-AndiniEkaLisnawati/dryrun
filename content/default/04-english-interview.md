# 04 — English Practice (lisan & tulisan)

JD meminta "able to communicate in English, both oral and written". Latih jawaban ini dengan **suara keras** 1–2 kali. Ganti bagian `[...]` dengan pengalamanmu yang asli — jangan menghafal kata per kata, hafalkan strukturnya.

Struktur jawaban pengalaman: **STAR** — Situation, Task, Action, Result.

---

**1. Tell me about yourself.**
> I'm a [your role] focused on [your main skills]. Recently I built [a project you're proud of], where I handled [two or three things you owned]. I enjoy [what motivates you at work], and I'm comfortable working with [the teams you collaborate with]. I'm applying to [company] because [one specific reason that connects your goals to theirs].

**2. What is the difference between Server Components and Client Components in Next.js?**
> Server Components render on the server, so they can fetch data or access secrets directly and they send no JavaScript to the browser. Client Components are marked with "use client"; they run in the browser too, so they can use state, effects, and event handlers. I keep components on the server by default and only make the interactive parts client components.

**3. How do you integrate a REST API in the frontend?**
> I usually put the API calls in a separate service layer with typed responses. I always check the response status, because fetch doesn't throw on 4xx or 5xx. In the UI I handle three states: loading, error with a retry option, and empty data. For client-side data that needs caching and refetching, I'd use a library like TanStack Query.

**4. How do you handle authentication?**
> I prefer storing tokens in HttpOnly, Secure cookies so JavaScript can't read them, which protects against XSS. Protected routes are checked on the server or in middleware and redirect to the login page. If the API returns 401, the app tries to refresh the token or logs the user out; if it returns 403, it shows an access-denied message.

**5. How do you improve performance in a React/Next.js app?**
> First I measure, using Lighthouse or the React Profiler. Then I reduce client-side JavaScript with Server Components and dynamic imports, optimize images with next/image, avoid unnecessary re-renders with memoization where it actually helps, and virtualize long lists.

**6. Tell me about a bug you fixed.** (STAR)
> *Situation:* [The form submitted twice when users clicked quickly.] *Task:* [I had to make submissions reliable.] *Action:* [I disabled the button while the request was pending and added a loading state.] *Result:* [Duplicate data stopped and QA closed the ticket.]

**7. How do you work with UI/UX, backend, and QA?**
> I review designs early and ask questions about edge cases, such as empty states and long text. With backend, I agree on the API contract first, so I can work with mock data in parallel. With QA, I make sure acceptance criteria are clear and I write unit tests for the logic before handing it over.

**8. What do you do if you disagree with a code review comment?**
> I first try to understand the reviewer's reasoning. If I still disagree, I explain my reasoning with facts, such as performance numbers or documentation, and we agree on a solution. The goal is better code, not winning the argument.

**9. Why should we hire you?**
> I match the core requirements: React, Next.js, TypeScript, REST API integration, and Git. I learn quickly and I care about clean, maintainable code. I'm also used to working in sprints and communicating with non-technical stakeholders.

**10. Do you have any questions for us?** (selalu siapkan 2)
> - What does the frontend tech stack and design system look like on this team?
> - How is code review and testing done, and what does a typical sprint look like?

---

### Frasa berguna
- "Could you clarify what you mean by…?" (minta penjelasan)
- "Let me think about that for a moment." (beri waktu berpikir)
- "In my previous project, I…" / "The trade-off is…"
- "I haven't used X in production, but I understand it works by…, and I'm confident I can learn it quickly." (jujur saat tidak tahu)
