import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { FORGE_BLOCKS, placesOf } from "@/lib/forge/blocks";
import { worksOf } from "@/lib/forge/works";
import { projects } from "../../../scripts/seed-data";

const works = worksOf(projects.map((project) => project.slug));

describe("the works of the forge", () => {
  it("exist for every project", () => {
    assert.equal(works.length, projects.length);
  });
  for (const work of works) {
    it(`${work.slug} fits on the wheel and has a part that glows`, () => {
      const places = work.build();
      assert.ok(places.length <= FORGE_BLOCKS, `${places.length} places`);
      for (const [x, y, z] of places) {
        assert.ok(
          Math.hypot(x, z) < 3.6 && y > 0.2 && y < 4.2,
          `${x} ${y} ${z}`,
        );
      }
      assert.ok(places.some(([, , , heat]) => heat >= 1));
      assert.equal(placesOf(work).length, FORGE_BLOCKS * 4);
    });
  }
});
