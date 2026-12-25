import { roomsFromMesh } from "./rooms";

test("walks each room along its walls", () => {
  // The walls deliberately do not follow the order of the ids.
  const edges = [
    { startID: 0, endID: 2 },
    { startID: 2, endID: 1 },
    { startID: 1, endID: 3 },
    { startID: 3, endID: 0 },
  ];
  const vertices = [0, 1, 2, 3, 4].map((id) => ({ id, x: id, y: 0 }));
  const [room, loosePoint, ...others] = roomsFromMesh({ vertices, edges });

  expect(others).toEqual([]);
  expect(loosePoint).toEqual([{ x: 4, y: 0 }]);
  expect(room).toHaveLength(4);
  room.forEach((corner, i) => {
    const next = room[(i + 1) % room.length];
    expect(
      edges.some(
        ({ startID, endID }) =>
          (startID === corner.x && endID === next.x) ||
          (startID === next.x && endID === corner.x)
      )
    ).toBe(true);
  });
});
