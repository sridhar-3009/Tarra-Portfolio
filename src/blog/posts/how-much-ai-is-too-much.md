---
title: "How Much AI Is Too Much?"
date: 2026-12-28
author: Sai Sridhar Tarra
category: AI Research
tags: [AI Safety, Superintelligence, AI Bubble, AI Governance, History of Technology]
featured: true
excerpt: AI is moving faster than anything I've ever watched, and some nights that genuinely scares me. My gut says anything that rises this fast has to crash. So I went and read a lot of history to check if my gut is right. It's half right.
---

# How Much AI Is Too Much?

I'll admit something. AI scares me a bit.

I work with this stuff every day. I build with it, I study it, I write about it on this site. And still, every few months something comes out that makes me sit back in my chair and go "wait, it can do *that* now?"

A few years ago I was impressed when a model wrote a function that compiled. This year the [International AI Safety Report](https://internationalaisafetyreport.org/publication/international-ai-safety-report-2026) mentioned, almost casually, that the top systems now hit gold medal level on International Maths Olympiad problems. ChatGPT went from a research demo to [roughly 900 million people a week](https://openai.com/index/how-chatgpt-adoption-has-expanded). That's more than one in ten humans on the planet, in about three years.

So two questions keep coming back to me. How much of this is too much? And the one my gut keeps whispering: doesn't everything that goes up this fast eventually come crashing down, lower than where it started?

Instead of just going with my gut, I sat down and did the reading. Old history, recent surveys, what the AI companies themselves say, and a brand new essay by Satya Nadella that honestly changed how I think about the whole thing. Here's where I ended up.

## My gut has a point

The "too fast, then crash" feeling isn't paranoia. It's happened. Lots of times. Including to AI itself, twice.

Back in 1954 there was a famous demo where a computer translated Russian into English and everyone lost their minds. What people didn't hear so loudly was that it worked on [49 hand-picked sentences and a 250-word vocabulary](https://en.wikipedia.org/wiki/AI_winter). The promises got way ahead of reality, the money dried up, and the field went into what people now call the first AI winter. (Funnily enough, some historians [argue that first winter was more myth than fact](https://cacm.acm.org/?p=750773). Fair.)

The second winter definitely happened. In the 1980s companies spent huge amounts on "expert systems", programs that followed long lists of hand-written rules, running on expensive special-purpose computers. In 1987 that whole market fell over, and for years "AI" was a word you avoided putting in a grant proposal.

And it's not just AI. Britain went completely mad for railways in the 1840s, and it ended in a crash. I don't need to tell anyone my age about the dot-com bubble, because we grew up hearing about it. The economist Carlota Perez actually argues this is basically a law of nature: every big technology wave comes with a [frenzy, a bubble, and a crash](https://en.wikipedia.org/wiki/Technological_Revolutions_and_Financial_Capital), and only *after* that comes the long, quiet period where it really changes how people live.

Is AI in a bubble right now? Some smart people think so. Gartner has reportedly estimated the industry needs something like [$8.5 trillion in revenue by 2030](https://www.wheresyoured.at/the-2026-haters-guide-to-the-ai-bubble/) to justify all the data centres being built, when forecasts top out around $3.6 trillion. Other smart people [say that's nonsense](https://iot-analytics.com/why-there-is-no-ai-bubble-analysis/) and point out that the big cloud companies literally can't build capacity fast enough for paying customers. I have no idea who's right about the money. Anyone who tells you they know for sure is selling something.

So yes, my gut is onto something. Fast things fall. But when I dug into what *actually* fell each time, I noticed something.

## What falls, and what doesn't

When the railway bubble burst, a lot of people lost a lot of money. But the tracks didn't get pulled up. Britain ran on those railways for the next hundred years.

When the dot-com bubble burst, Pets.com disappeared. The fibre-optic cables everyone had overbuilt? They stayed in the ground, and they quietly carried the next twenty years of the internet. Including, eventually, YouTube, Netflix, and the very AI models we're now worried about.

My favourite example is Gutenberg. He invented the printing press, and then [went broke](https://dwarkesh.com/p/ada-palmer). He lost his own print shop to the man who had funded him. As Nadella points out in an essay I'll get to later, printing only really started paying off decades afterwards, once Venetian merchant ships and big book fairs like Frankfurt's could get books to enough readers. Gutenberg fell. Printing very much did not.

Even the AI winters work like this. Funding died, companies died, careers stalled. But the ideas kept going in the background. Backpropagation, the basic trick that lets neural networks learn from their mistakes, got revived in the middle of all that gloom in the 1980s. It's still the method behind almost every model you've used this week.

So here's my honest answer to "will anything achieved this fast fall lower than anything?"

The hype? Probably, yeah. Some companies will go under. Share prices will swing. Someone will write a very smug "I told you so" article. But the *capability* doesn't un-invent itself. A model that can do something can still do it the morning after the stock price drops.

And that's actually the bit that worries me. Not that AI crashes. That it *doesn't*, and keeps getting better faster than we get better at understanding it.

## So how much is too much?

Nobody has a neat number for this, and I'm a bit suspicious of anyone who does.

The way I've started thinking about it: "too much" isn't a level of intelligence. It's a gap. The gap between what a system can do, and how well we can check what it's doing, steer it, and clean up after it when it gets something wrong. When that gap is small, a smarter model is just a better tool. When it gets big, we're in a very different situation, and we might not notice right away.

To be fair to the labs, they seem to think about it in a similar way, at least on paper. Anthropic, Google DeepMind and OpenAI have each written down their own safety rules with "red lines" in them. The idea is roughly: if a model gets good enough to, say, seriously help someone make a bioweapon or run cyberattacks on its own, [extra safeguards are supposed to switch on](https://arxiv.org/pdf/2602.21012). That's a good idea. The catch is that these are [mostly voluntary](https://arxiv.org/pdf/2511.19863), and one 2026 paper found the thresholds were set in a [pretty ad hoc way](https://arxiv.org/pdf/2607.16112). They're promises the companies make to themselves.

Some people want the line drawn much earlier. Last year the Future of Life Institute put out a [Statement on Superintelligence](https://futureoflife.org/press-release/prominent-scientists-faith-leaders-policymakers-and-artists-call-for-a-prohibition-on-superintelligence/) basically saying: don't build it until scientists broadly agree it can be done safely, and the public is on board. The list of people who signed it is wild. Steve Wozniak, Prince Harry and Steve Bannon on the same page about anything is something. The heads of the big AI labs, though, [didn't sign](https://www.nbcnews.com/tech/innovation/ai-superintelligence-ban-from-prince-harry-to-steve-bannon-unlikely-c-rcna238747).

And the researchers themselves seem more nervous than they used to be. In an October poll of 103 AI researchers, [about 30% said](https://www.digitaljournal.com/article/ai-researchers-sound-alarm-over-self-improving-systems-and-catastrophic-risk/) it's "very plausible" that self-improving AI poses a major risk to humanity within five years. Ask about superintelligence specifically and that jumps to about 70%.

Now, I'm doing a stats degree, so I can't let that one go without a footnote. 103 people answering a poll is a small sample. And it measures what experts *believe*, not what's going to happen. Same with timelines. One group thinks AI better than the best human AI researchers is [likely in 2027](https://www.defenseone.com/threats/2026/11/i-was-seriously-wrong-ai-experts-say-superintelligent-ai-may-arrive-soon-next-year/417348/) unless someone deliberately slows down. A bigger panel of experts puts AI that matches humans at most things [closer to 2050](https://aimultiple.com/artificial-general-intelligence-singularity-timing).

What I take from that isn't any one number. It's how wide the spread is. When the people who know the most disagree by twenty-plus years, that tells you something. We're making very big decisions while very unsure. And the loudest people on both ends, the "it's all hype" crowd and the "we're all doomed" crowd, are probably both more confident than they've earned.

## The essay that helped

Just hours before I sat down to finish this, Satya Nadella published an essay called [*A Golden Age for the Living*](https://snscratchpad.com/posts/a-golden-age-for-the-living/). I expected a CEO blog post. It turned out to be a history lesson, built on the historian Ada Palmer's book [*Inventing the Renaissance*](https://press.uchicago.edu/ucp/books/book/chicago/I/bo246135916.html), and it gave me a much better way to think about all of this.

His starting point is simple, and it stuck with me. We look back at the Renaissance and call it a golden age because of the paintings and the cathedrals. But if you were actually living through it, with the wars and the plagues, it often didn't feel golden at all. So the real question isn't whether people in 200 years will call this the golden age of AI. It's whether it's good for *us*, the people living through it right now.

He pulls five lessons out of that period. Two of them are the ones I keep rereading.

The first is about building institutions that learn. When the printing press showed up, it was the scary new technology of its day, and people had real reasons to be scared. The Catholic Church's answer was to ban things. It kept a list of forbidden books. Francis Bacon had a different answer: test ideas, write down what you find, and share it so other people can check you and build on it. His thinking helped inspire the Royal Society in London, founded in 1660, where people ran experiments, argued over the results, and published them. Their motto was [*Nullius in verba*](https://en.wikipedia.org/wiki/Nullius_in_verba), which roughly means "take nobody's word for it."

Nadella's point is that we can't run AI on "prophecy or panic." Not on the people promising paradise, and not on the people promising the apocalypse. We need the Royal Society approach: watch what actually happens, especially when things go wrong, learn from it, and fold those lessons into how the next systems get tested. He links to [five concrete steps Microsoft proposed](https://blogs.microsoft.com/blog/2026/12/08/ai-safety-cant-wait/) earlier this month, like legal limits on the most dangerous capabilities, government testing of the biggest models, and proper ways to report and learn from AI incidents. The line I liked most: we won't get it all right first time, so we need institutions whose ability to learn grows as fast as the technology does.

The second lesson is about talking across borders. In 1479, Lorenzo de' Medici travelled to Naples to negotiate with a king Florence had been at war with. That's a risky trip. A woman called Ippolita Maria Sforza helped make the talks work, and Palmer credits her with holding a shaky peace together. Nadella makes a point I hadn't thought about: diplomacy is hard to celebrate, because when it works, the result is a disaster that never happened. Countries are going to compete on AI. That's fine. But they need to keep talking about the risks that don't care about borders before a crisis forces them to, the same way airlines already share safety data with each other.

Then he ends with a carnival song Lorenzo de' Medici wrote around 1490. It goes roughly like this: youth is beautiful, and it flies away. If you want to be happy, be happy now. Nothing about tomorrow is certain.

Medici's answer to an uncertain future was to grab today with both hands. Nadella's is different, and I think better: give people a real say in what the future looks like. His line is "golden ages feel golden to the people who have agency in them."

That's the best answer to my scary question that I've found.

## Where I've landed

So, is AI scary? A bit, yeah. I don't think it's silly to feel that.

Will the fast rise come with a fall? Probably, in some form. The money will swing, some companies won't make it, the headlines will flip from "AI changes everything" to "AI was overhyped" and probably back again. That part is normal. It happened with railways, with the internet, with AI twice already. And each time, the technology itself stayed.

How much is too much? For me, it's the point where these systems get more capable than our ability to check them, steer them, and fix things when they break. So the question I actually care about isn't "how smart is the next model?" It's "are we getting better at checking these things as fast as they're getting better?" Right now, honestly, I'm not sure we are.

But the fix isn't panic, and it isn't blind faith either. It's the slightly boring thing a group of curious people in London figured out over 350 years ago. Take nobody's word for it. Not the labs', not the doomers', and definitely not mine. Measure things. Be open about what goes wrong. And make sure normal people get a say in where this goes.

---

**Sources and further reading**

- Satya Nadella, [A Golden Age for the Living](https://snscratchpad.com/posts/a-golden-age-for-the-living/) (December 2026)
- Brad Smith, [AI safety can't wait](https://blogs.microsoft.com/blog/2026/12/08/ai-safety-cant-wait/) (Microsoft, December 2026)
- Ada Palmer, [*Inventing the Renaissance*](https://press.uchicago.edu/ucp/books/book/chicago/I/bo246135916.html), and her [conversation with Dwarkesh Patel](https://dwarkesh.com/p/ada-palmer)
- [International AI Safety Report 2026](https://internationalaisafetyreport.org/publication/international-ai-safety-report-2026) ([full text](https://arxiv.org/pdf/2602.21012)) and its [update on safeguards](https://arxiv.org/pdf/2511.19863)
- [AI winter](https://en.wikipedia.org/wiki/AI_winter) on Wikipedia, and [Communications of the ACM on the "first AI winter"](https://cacm.acm.org/?p=750773)
- Carlota Perez, [*Technological Revolutions and Financial Capital*](https://en.wikipedia.org/wiki/Technological_Revolutions_and_Financial_Capital)
- Future of Life Institute, [Statement on Superintelligence](https://futureoflife.org/press-release/prominent-scientists-faith-leaders-policymakers-and-artists-call-for-a-prohibition-on-superintelligence/), and [NBC News on who signed it](https://www.nbcnews.com/tech/innovation/ai-superintelligence-ban-from-prince-harry-to-steve-bannon-unlikely-c-rcna238747)
- [Harmonizing AI safety thresholds](https://arxiv.org/pdf/2607.16112) (2026)
- [AI researchers' poll on self-improving systems](https://www.digitaljournal.com/article/ai-researchers-sound-alarm-over-self-improving-systems-and-catastrophic-risk/) (Digital Journal, October 2026)
- Timelines: [Defense One](https://www.defenseone.com/threats/2026/11/i-was-seriously-wrong-ai-experts-say-superintelligent-ai-may-arrive-soon-next-year/417348/) and [AIMultiple](https://aimultiple.com/artificial-general-intelligence-singularity-timing)
- OpenAI, [How ChatGPT adoption has expanded](https://openai.com/index/how-chatgpt-adoption-has-expanded)
- The bubble debate: [the bear case](https://www.wheresyoured.at/the-2026-haters-guide-to-the-ai-bubble/) and [the counterargument](https://iot-analytics.com/why-there-is-no-ai-bubble-analysis/)
