import { act, fireEvent, render, screen } from "@testing-library/react";
import Dashboard from "./Dashboard";

const mockFetchPage = jest.fn();
let mockReachEnd: () => void = () => {};

jest.mock("../../database/subabaseClient", () => {
  const query = (before?: string): object => ({
    select: () => query(before),
    eq: () => query(before),
    order: () => query(before),
    lt: (_column: string, value: string) => query(value),
    limit: () => mockFetchPage(before),
  });
  return { supabase: { from: () => query() } };
});
jest.mock("../../hooks/useAuth", () => {
  const user = { id: "u", user_metadata: { full_name: "Test" } };
  return { useAuth: () => ({ user }) };
});
jest.mock("./LastPlan", () => ({ __esModule: true, default: () => null }));
jest.mock("../../components/AddProjectCard", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("../../components/ProjectCard", () => ({
  __esModule: true,
  default: ({ project }: { project: { name: string } }) => (
    <article>{project.name}</article>
  ),
}));
jest.mock("./LoadOnScroll", () => ({
  __esModule: true,
  default: ({ onReach }: { onReach: () => void }) => {
    mockReachEnd = onReach;
    return <div data-testid="end" />;
  },
}));

const page = (from: number, count: number) => ({
  error: null,
  data: Array.from({ length: count }, (_, i) => ({
    id: String(from + i),
    name: `project ${from + i}`,
    created_at: `time ${from + i}`,
  })),
});

beforeEach(() => mockFetchPage.mockReset());

test("loads page after page on scroll until none are left", async () => {
  mockFetchPage
    .mockResolvedValueOnce(page(0, 25))
    .mockResolvedValueOnce(page(25, 3));
  render(<Dashboard />);

  await screen.findByTestId("end");
  expect(screen.getAllByRole("article")).toHaveLength(25);

  await act(async () => mockReachEnd());
  expect(mockFetchPage.mock.calls).toEqual([[undefined], ["time 24"]]);
  expect(screen.getAllByRole("article")).toHaveLength(28);
  expect(screen.queryByTestId("end")).toBeNull();
});

test("keeps the list and waits for a retry when loading fails", async () => {
  mockFetchPage
    .mockResolvedValueOnce(page(0, 25))
    .mockResolvedValueOnce({ data: null, error: { message: "offline" } })
    .mockResolvedValueOnce(page(25, 1));
  render(<Dashboard />);

  await screen.findByTestId("end");
  await act(async () => mockReachEnd());
  expect(screen.getAllByRole("article")).toHaveLength(25);
  expect(screen.queryByTestId("end")).toBeNull();

  await act(async () => {
    fireEvent.click(screen.getByRole("button"));
  });
  expect(screen.getAllByRole("article")).toHaveLength(26);
});
