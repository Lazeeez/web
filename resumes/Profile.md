# Lajat Manekar

## LinkedIn headline

Backend Engineer at NEC via Human Resocia | Search & AI Infrastructure | C++, Python, Distributed Systems | Tokyo

## About

I build search and inference systems in Tokyo. At NEC, I owned the services that retrieve documents, run LLM inference and stream responses to employees. Combining keyword and vector search with reranking raised recall@10 from 71% to 89% across two million documents. Dynamic batching cut inference cost per request by 25%.

I also work on HYDRAstor, NEC’s distributed backup system. I’ve tracked down lock contention, rebuilt the test pipeline across 10+ servers and led technical sessions for a Japanese-speaking engineering team.

Outside work, I built Epzero, a C++ vector database, and Allfather, a search engine that maps bug reports to code. One finding changed what I shipped. On LongEval, HNSW missed later insertions more often than older ones at the same exact rank. Reversing the insertion order erased the gap. Epzero now includes tools to identify and repair poorly connected vectors without rebuilding the index.

I’m interested in engineering roles in search, ML infrastructure and distributed systems. I work in English and Japanese and am pursuing an MS in Computer Science at Georgia Tech.

## Featured projects

- [Epzero — How does insertion order affect search quality?](https://lajatbeinga.dev/work/epzero#research)
- [Allfather — Inspect 291 individual bug reports and see what the ranker found](https://lajatbeinga.dev/work/allfather)
- [Maat — A balanced ledger can still hide duplicate payments](https://lajatbeinga.dev/work/maat#benchmarks)

## Short introductions for applications

### Search and ML infrastructure

At NEC I worked on both sides of serving an LLM request. I improved retrieval across two million documents and cut inference cost per request by 25%. I also built [Allfather](https://lajatbeinga.dev/work/allfather), a code search system that ranked a changed function in its top ten for 79.7% of 311 bugs from projects excluded from training.

### Backend and distributed systems

At NEC I work on distributed backup storage and built gateway services handling 500 concurrent AI response streams. I also built [Epzero](https://lajatbeinga.dev/work/epzero), a replicated C++ vector database. Simulating network failures exposed two bugs in my router, one that replayed writes after a lost reply and another that let an out-of-sync replica serve stale reads. Both fixes now have regression tests.
