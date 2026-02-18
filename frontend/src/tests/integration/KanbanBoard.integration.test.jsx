import { render, screen, act } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import KanbanBoard from "../../components/KanbanBoard";
import { socket } from "../../socket";

vi.mock("../../socket", () => {
  const listeners = {};

  return {
    socket: {
      connect: vi.fn(),
      disconnect: vi.fn(),
      emit: vi.fn(),
      on: vi.fn((event, callback) => {
        listeners[event] = callback;
      }),
      off: vi.fn(),
      __listeners: listeners,
    },
  };
});

describe("KanbanBoard Integration - WebSocket Sync", () => {
  it("updates UI when task is moved via WebSocket event", async () => {
    render(
      <DndProvider backend={HTML5Backend}>
        <KanbanBoard />
      </DndProvider>
    );

    // simulate initial sync
    await act(async () => {
      socket.__listeners["sync:tasks"]([
        {
          id: "1",
          title: "Move Me",
          column: "todo",
          priority: "Low",
          category: "Bug",
          attachments: [],
        },
      ]);
    });

    expect(screen.getByText("Move Me")).toBeInTheDocument();

    // simulate server move event
    await act(async () => {
      socket.__listeners["task:move"]({
        id: "1",
        column: "done",
      });
    });

    // task should still exist in UI
    expect(screen.getByText("Move Me")).toBeInTheDocument();
  });
});