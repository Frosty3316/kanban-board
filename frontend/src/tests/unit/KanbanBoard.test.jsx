import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import KanbanBoard from "../../components/KanbanBoard";
import { socket } from "../../socket";

vi.mock("../../socket", () => {
  return {
    socket: {
      connect: vi.fn(),
      disconnect: vi.fn(),
      emit: vi.fn(),
      on: vi.fn((event, callback) => {
        if (event === "sync:tasks") {
          callback([]);
        }
      }),
      off: vi.fn(),
    },
  };
});

describe("KanbanBoard - Add Task", () => {
  it("emits task:create when Add Task button is clicked", () => {
    render(
      <DndProvider backend={HTML5Backend}>
        <KanbanBoard />
      </DndProvider>
    );

    const input = screen.getByPlaceholderText("Enter new task...");
    fireEvent.change(input, { target: { value: "Test Task" } });

    const button = screen.getByText("Add Task");
    fireEvent.click(button);

    expect(socket.emit).toHaveBeenCalledWith("task:create", {
      title: "Test Task",
    });
  });
});

  it("emits task:create when Enter key is pressed", () => {
    render(
      <DndProvider backend={HTML5Backend}>
        <KanbanBoard />
      </DndProvider>
    );

    const input = screen.getByPlaceholderText("Enter new task...");
    fireEvent.change(input, { target: { value: "Enter Task" } });
    fireEvent.keyDown(input, { key: "Enter", code: "Enter" });

    expect(socket.emit).toHaveBeenCalledWith("task:create", {
      title: "Enter Task",
    });
  });

  it("emits task:delete when Delete button is clicked", () => {
    // simulate server sending one task
    socket.on.mockImplementation((event, callback) => {
      if (event === "sync:tasks") {
        callback([
          {
            id: "1",
            title: "Delete Me",
            column: "todo",
            priority: "Low",
            category: "Bug",
            attachments: [],
          },
        ]);
      }
    });

    render(
      <DndProvider backend={HTML5Backend}>
        <KanbanBoard />
      </DndProvider>
    );

    const deleteButton = screen.getByText("Delete");
    fireEvent.click(deleteButton);

    expect(socket.emit).toHaveBeenCalledWith("task:delete", "1");
  });