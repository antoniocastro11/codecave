---
title: Two Sum
platform: LeetCode
url: https://leetcode.com/problems/two-sum/
language: Python
tags: [Arrays, Hash map]
date: 2026-10-07
---

```python
def two_sum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        if target - n in seen:
            return [seen[target - n], i]
        seen[n] = i
```

Complexidade: O(n) tempo, O(n) espaço.
