# AI-assisted teaching example (ChatGPT).
def pair(a, target):
    # Input must be sorted from low to high.
    left, right = 0, len(a) - 1
    while left < right:
        total = a[left] + a[right]
        if total == target:
            return a[left], a[right]
        if total < target:
            left += 1  # Even the largest partner was too small.
        else:
            right -= 1  # Even the smallest partner was too large.
    return None  # No two distinct positions remain.


def best_sum(a, k):
    # Find the largest sum of k consecutive values.
    if not 1 <= k <= len(a):
        raise ValueError("Invalid window size")
    total = 0
    for i in range(k):
        total += a[i]
    best = total  # The first window may be negative.
    for i in range(k, len(a)):
        total = total - a[i - k] + a[i]
        best = max(best, total)
    return best


print(pair([2, 4, 5, 7, 9, 12, 16], 14))
print(best_sum([4, 2, 7, 1, 8, 3, 5], 3))
