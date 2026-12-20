# Notes used for the rewrite

These notes keep only what the article uses. Counts, dates, and staffing figures from the internal summary are left out.

## The story

A central data team built analytics and AI products for the whole organization. That fit the early years, when the tools were new and the skilled people were few. Demand later grew faster than that team could hire. Domain teams waited for a team that knew their data less well than they did.

The response was a platform, not a larger queue. Domain teams build on a shared path. The central team runs the platform, keeps the standards, and teaches.

## People

The work started with sponsorship, not tools. Leadership committees gave a mandate. Each domain got a business owner and a data owner. A governance role kept definitions and quality rules. An operating-model workstream lined up groups that had not had to agree.

Four roles pass the work around: consumers, owners, creators, and platform providers. Owners drive demand. Creators manage supply.

A data product creator is accountable for a domain's products, often part time, close to the business. An enterprise data product creator is a full-time specialist for complex or cross-domain work.

## The path

A creator meets six parts, in order:

1. A workspace from one request, called a lake in the box.
2. Orchestration on Airflow on Astro, including a wait for another team's pipeline.
3. One route for onboarding datasets.
4. The same ingest, store, curate, and publish pattern, under guidelines, governance, and guardrails.
5. Reusable curation with bitemporal views: when a thing happened, and when you learned it.
6. Written support steps and monitoring, from the first day.

## Teaching

The curriculum covers define and plan, implement, deploy, and operate. Each phase names one path of tools. It was written when assistants were already helping people write code.

A pilot cohort of experienced engineers came first. Larger cohorts followed. Each cohort has a readiness check, a hands-on week, and a capstone. People who pass are certified. Badges add up to that certification.

## External fact used

Zhamak Dehghani, "How to Move Beyond a Monolithic Data Lake to a Distributed Data Mesh," martinfowler.com, 20 May 2019. The page says a centralized model can work for a simpler domain, and that it fails for enterprises with rich domains, many sources, and many consumers. Opened 20 December 2026.
