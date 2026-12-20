# Cross the lake on a road you can trust

*How domain teams learned to build and support their own data products.*

![A single car on a long causeway crossing a calm lake toward the far shore.](/writing/democratizing-data-products/cover.jpg)

A lake does not care how many people need to cross it. For years, one ferry did the crossing. The teams who knew the far shore best stood on the dock and waited for the boat.

You have a chance to let your teams cross the lake themselves and still arrive with data you can trust.

Build the road once. Then teams cross without waiting.

## The ferry was the right first crossing

In the early years, the water was hard to work. The tools were new. The people who could run them were few. One central team made sense. You pooled the rare skill, and the first data products got built.

That ferry was the right boat for that water. A small crew can cross a lake. A small crew cannot carry every team that later wants the same trip.

The skills were scarce because the tools were heavy. Parallel processing and the lakes built on it needed specialists. Hiring them was slow. Training them was slower. One crew, in one place, was how the first crossings happened.

## A dock queue is not a plan

The tools got easier. The demand did not. Every group wanted a product of its own. The ferry still had one deck. The line on the dock grew with every new team, and the crew grew only as fast as you could hire.

The people waiting knew their own water. The crew on the boat knew the tools. A queue put the people who understood the data least in charge of the wait.

![Cars and people waiting on a dock for a small ferry, with the far shore across the lake.](/writing/democratizing-data-products/ferry.jpg)

In 2019, Zhamak Dehghani wrote that a central lake team does not scale when the sources and the readers multiply. The work has to move to the domains, with a shared platform under them. That is the same dock problem, said in data words.

## Pave the road, then teach the drive

You did not start with the asphalt. You started with who may open a lane. Leaders gave the work a mandate. Each domain got a business owner and a data owner. A governance role kept the definitions and the quality rules. Groups that had never agreed on how data work gets done sat together until they did.

Four roles pass the work around. A consumer looks for a trusted product and uses it, without asking anyone. If none exists, the owner decides the gap is worth filling. A creator builds the product and publishes it. The platform team keeps the road open: the tools, the rules, and the support. Each product a creator publishes is one more crossing the next consumer can make alone.

A road nobody can drive is only a cost. So you taught the path before you called it paved. The lessons follow the trip from start to finish: define and plan, implement, deploy, and operate. Each phase names one way to do the work. You wrote them while assistants were already helping people write code, so the lessons assume that help.

Two kinds of drivers came out of that. A data product creator is accountable for a domain's products, often part time, close to the business. An enterprise data product creator is a full-time specialist, for work that crosses domains or gets too hard for one team. Owners ask for the trip. Creators make it.

![A learner at the wheel and an instructor in the passenger seat, on a road beside a lake.](/writing/democratizing-data-products/lesson.jpg)

The road itself is six parts, in the order a creator meets them.

1. A workspace, ready to use. One request, and the team can start. This is the lake in the box.
2. A timetable. Airflow on Astro runs the jobs. One team's work can wait for another team's work, without a person carrying a message.
3. One on-ramp. Datasets come in by a single route, so the first step looks the same for every team.
4. Marked lanes. Bring the data in, store it, clean it, and publish it, the same way each time. Around those lanes sit three rules: guidelines, governance, and guardrails. Guidelines are the signs. Governance is who may open a lane. Guardrails stop the mistake the sign only warns about.
5. A log with two clocks. The curation tools keep a record of when a thing happened, and of when you learned it. An auditor asks both questions. The log answers both, without a rebuild.
6. A road crew from day one. Written steps, and monitors tied to the service level you promised. A product you cannot support is not finished.

![An empty paved lane on a causeway, with rails and water on both sides.](/writing/democratizing-data-products/road.jpg)

![A short bridge span on the crossing, with one car on the deck and open water below.](/writing/democratizing-data-products/bridge.jpg)

None of these parts is clever alone. They matter because they arrive together, already agreed with the people who govern the data and the people who support it.

Then the classes. A pilot of experienced engineers went first. Larger groups followed. Each group gets a readiness check, a hands-on week on a practice road, and a final drive where they show they can use the real one. People who pass are certified.

![The far end of the causeway, where the road meets a quiet street and people walk on.](/writing/democratizing-data-products/far-shore.jpg)

Group after group, domain teams gain people who can build and support their own products. Capacity no longer depends on how fast the central team hires. It grows with every team you certify.

The central team has not gone away. It keeps the causeway, keeps the rules honest, and teaches. The domain teams are no longer standing on the dock. They build what they need, support what they build, and spend their time on what the data tells them.

You have a chance to let your teams cross the lake themselves and still arrive with data you can trust.

Pick one domain this quarter. A second team starts crossing.

The ferry is still there for the hard spans. Most mornings, the road is enough. The point was never the boat. The point was the work waiting on the far shore.

## Source

Zhamak Dehghani, [How to Move Beyond a Monolithic Data Lake to a Distributed Data Mesh](https://martinfowler.com/articles/data-monolith-to-mesh.html), 20 May 2019.
