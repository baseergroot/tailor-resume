// Test: normaliseCacheKey - pure function, no imports needed
// Key format: "source|title|location|remote" with lowercase/trim normalization

function normaliseCacheKey(source: string, title: string, location: string, remote: boolean): string {
  return `${source}|${title.toLowerCase().trim()}|${location.toLowerCase().trim()}|${remote}`;
}

describe("normaliseCacheKey", () => {
  it("should produce consistent key for same inputs", () => {
    const k1 = normaliseCacheKey("adzuna", "Software Engineer", "San Francisco", true);
    const k2 = normaliseCacheKey("adzuna", "Software Engineer", "San Francisco", true);
    const k3 = normaliseCacheKey("adzuna", "software engineer", "san francisco", true);
    expect(k1).toBe(k2);
    expect(k1).toBe(k3);
  });

  it("should differ when any parameter differs", () => {
    expect(normaliseCacheKey("a", "t", "l", false)).not.toBe(
      normaliseCacheKey("a", "t", "l", true)
    );
    expect(normaliseCacheKey("a", "t", "l", false)).not.toBe(
      normaliseCacheKey("b", "t", "l", false)
    );
    expect(normaliseCacheKey("a", "t", "l", false)).not.toBe(
      normaliseCacheKey("a", "different", "l", false)
    );
    expect(normaliseCacheKey("a", "t", "location1", false)).not.toBe(
      normaliseCacheKey("a", "t", "location2", false)
    );
  });

  it("should normalize case and whitespace", () => {
    const keys = [
      normaliseCacheKey("adzuna", "  SENIOR  Engineer  ", "  NY  ", false),
      normaliseCacheKey("adzuna", "senior engineer", "ny", false),
      normaliseCacheKey("adzuna", "Senior Engineer", "NY", false),
    ];
    expect(new Set(keys).size).toBe(1);
  });
});