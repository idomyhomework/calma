# 17: Search

**What to build:** A person can search the text of their Thoughts, Takeaways and Insights and filter Thoughts by Emotion. Search ignores case and accents and treats ё as е, so "que" finds "qué" and "еще" finds "ещё".

**Blocked by:** 07, 09

**Status:** ready-for-agent

- [ ] Search covers Thoughts, Takeaways and Insights
- [ ] Matching ignores case and diacritics and folds ё to е
- [ ] Thoughts can be filtered by Emotion, with or without a text query
- [ ] Results open the Thought or Session they came from
- [ ] Let-go Thoughts never appear in results
- [ ] Core tests cover normalization and the Emotion filter
