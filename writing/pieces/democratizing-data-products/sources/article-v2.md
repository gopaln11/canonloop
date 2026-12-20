# Democratizing Data Product Creation: from a central build team to a paved path

*How one large enterprise taught its domain teams to build and support their own data products.*

<!-- Cover image: images-v2/06-cover.png (1200 x 627). Upload it as the article cover. -->
![Cover: Democratizing data product creation, from a central build team to a paved path.](images-v2/06-cover.png)

## Big data was the talk of the industry

In 2011, the McKinsey Global Institute published a report on big data with a plain claim in its title: it was "the next frontier for innovation, competition, and productivity." Boardrooms agreed. Every large organization wanted an edge from data and analytics, and the phrase that captured the mood was already five years old.

In 2006, the data scientist Clive Humby told a room of marketers that data is the new oil. The part people forget is the refining. He said data is like crude: valuable, but not really usable until it is refined. Eleven years later, The Economist ran a leader under the headline "The world's most valuable resource is no longer oil, but data."

The comparison stuck because it is useful. Oil in the ground does nothing. You need wells, pipelines and refineries. Data is the same. The value sits in the refining.

## The need of the hour: build it centrally

So we built refineries. We did what most enterprises did. We stood up central data teams to build analytics and AI solutions for the whole organization.

That was the right call at the time. The skills were rare. Parallel-processing frameworks such as MapReduce, and the data lakes built on them, needed specialists who were hard to hire and slow to train. In 2012, Harvard Business Review called the data scientist the sexiest job of the 21st century. Those people were hard to find and slow to grow. A single central team let us pool scarce talent and get the first solutions out.

## When the refinery becomes the queue

Over the years the discipline matured. The tools got better. Assisted development moved to center stage, and building a pipeline needed a rare skill set less and less. The demand did not slow down either. Every group wanted data products.

A central team has one kind of capacity: its own. Groups sent many more requests than one central team could ever build, and the requests grew with every group we served, while the team grew only as fast as we could hire. The refinery became the queue. Business teams that understood their data best were waiting for a team that understood it least.

Others saw the same shape. In 2019, Zhamak Dehghani argued that a monolithic data lake owned by one specialized team does not scale with the number of sources and consumers. Her answer, data mesh, moved ownership to the domains and put a self-serve platform underneath them.

![A before and after diagram. On the left, six groups send requests to one central data team. On the right, three domain teams build on a shared paved path, with a central team providing platform, standards and training.](images-v2/02-central-vs-federated.png)

## From central builder to platform provider

Enterprise data organizations tend to respond the same way. They mature into centers of excellence. They stop being the only builders and start vending platforms: a "lake in the box" that a group can request and use, with a paved path to follow.

The paved path is a simple idea. A paved road does not stop you walking across the grass. It makes the road so much faster that you rarely would. Spotify described the same idea in 2020 as a "golden path": an opinionated and supported way to build software. The point is to settle the questions that have one right answer, so that teams spend their time on the ones that do not.

This is the story of how we built one, and what it took to make it work firm-wide.

![A five-stage timeline: big data bandwagon, central build teams, bottleneck, platform provider, federated creators.](images-v2/01-story-timeline.png)

## Start with people, not tools

We did not start with technology. We started with sponsorship.

Leadership committees gave the work a mandate and kept it connected to the business. We introduced Business Owners and Data Owners, so that each domain had one accountable leader. We added a data governance role to look after definitions and quality rules day to day. And we ran an operating-model workstream to line up groups that had never had to agree on how data work gets done.

The model that came out of it has four roles: consumers, owners, creators and platform providers. They pass work around a loop. A consumer looks for a trusted product and, if one exists, uses it without asking anyone. If not, the owner of that domain decides whether the gap is worth filling. A creator builds the product to shared standards and publishes it. The platform provider supplies the tools, policy and support that make every step possible. Each product a creator publishes is one more thing the next consumer can find alone. That is how access scales past the size of the team answering requests.

![A loop of four roles: consumers, owners, creators and platform providers, with arrows showing the hand-offs.](images-v2/03-operating-model-loop.png)

## Teach the path before you pave it

A platform nobody knows how to use is only a cost. So a separate workstream built a curriculum.

It covers the end-to-end phases of creating a data product: define and plan, implement, deploy and operate. Each phase is a short series of chapters, and each chapter names one paved path of technologies for the work at hand. Learners earn badges as they go, and the badges add up to a certification. We wrote it at the peak of the AI revolution, which turned out to matter: the curriculum had to assume that assistants would help write the code.

We also named the people who would earn it. The Data Product Creator is a single accountable person who delivers and supports the data products a business domain needs. Most do this part time, from business-aligned IT teams. The Enterprise Data Product Creator is a full-time specialist in the central data office, who takes the complex or cross-domain work. Simple and local work stays in the domain. Complex or cross-cutting work goes to the specialist. Owners and stewards sit alongside them. Owners drive demand, and creators manage supply.

Platform engineers, data engineers, product managers, governance specialists and operations and support teams then built a suite of tools and AI skills to make that curriculum real. It took years of learning and, honestly, unlearning. A lot of what a central team knows is habit, and habit does not travel well to many teams.

## The paved path

Here is what a creator gets, in the order they meet it.

1. **A lake in the box.** One request vends a Databricks workspace, with the access a team needs to start.
2. **Orchestration.** Airflow on Astro schedules the work. Plugins handle dependencies across deployments, so one team's pipeline can wait for another's without a manual hand-off.
3. **A data factory.** A single route for onboarding datasets, so the first step looks the same for every team.
4. **Standard layers.** Ingestion, storage, curation and publishing follow one pattern, wrapped in what we call the 3 Gs: guidelines, governance and guardrails. Guidelines tell you what good looks like. Governance says who decides. Guardrails stop the mistakes that guidelines only warn about.
5. **Reusable curation frameworks.** These use bitemporal views, which track change along more than one time dimension. Think of a ledger that records both when something happened and when you found out about it. Regulators and auditors ask both questions, and a bitemporal record answers both without a rebuild.
6. **Support from day one.** Standard operating procedures and integrations with monitoring dashboards, built for demanding service levels. A product that cannot be supported is not finished.

![The six parts of the paved path as a flow from lake in the box to standard layers, with curation frameworks and support beneath, and the 3 Gs wrapped around all of it.](images-v2/04-paved-path.png)

None of these is clever on its own. The value is that they arrive together, already agreed with governance and operations, so a team never has to pick between them.

## Cohorts build capacity

The last piece is people again. We run training in cohorts. We started with a pilot cohort of experienced engineers, then moved to larger cohorts. Each cohort gets a readiness check, a hands-on week in a safe training environment, and a capstone where it shows it can build on the path. Engineers and candidates who pass are certified.

![Two rows. Top: the four curriculum phases, Define and Plan, Implement, Deploy and Operate, each with its paved path of technologies. Bottom: cohort, capstone, badges and certified creator.](images-v2/05-curriculum-phases.png)

Cohort after cohort, domain teams gain people who can build and support their own data products. That changes the economics of the whole system. Capacity no longer depends on how fast the central team hires. It grows with every team we certify.

The central team has not gone away. It runs the platform, keeps the standards honest and teaches. But the domain teams are no longer waiting in a queue. They build what they need, support what they build, and spend their time on what the data tells them.

That was the goal from the start. The refinery was never the point. The insight was.

---

**Sources and further reading**

- Clive Humby on "data is the new oil", as reported by the Association of National Advertisers, 3 November 2006: https://ana.blogs.com/maestros/2006/11/data_is_the_new.html
- "The world's most valuable resource is no longer oil, but data," The Economist, 6 May 2017: https://www.economist.com/leaders/2017/05/06/the-worlds-most-valuable-resource-is-no-longer-oil-but-data
- McKinsey Global Institute, "Big data: The next frontier for innovation, competition, and productivity," May 2011: https://www.mckinsey.com/capabilities/mckinsey-digital/our-insights/big-data-the-next-frontier-for-innovation
- Thomas H. Davenport and D.J. Patil, "Data Scientist: The Sexiest Job of the 21st Century," Harvard Business Review, October 2012: https://hbr.org/2012/10/data-scientist-the-sexiest-job-of-the-21st-century
- Zhamak Dehghani, "How to Move Beyond a Monolithic Data Lake to a Distributed Data Mesh," martinfowler.com, 20 May 2019: https://martinfowler.com/articles/data-monolith-to-mesh.html
- "How We Use Golden Paths to Solve Fragmentation in Our Software Ecosystem," Spotify Engineering, 17 August 2020: https://engineering.atspotify.com/2020/08/how-we-use-golden-paths-to-solve-fragmentation-in-our-software-ecosystem/
