import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import BudgetProgress from "../BudgetProgress";


afterEach(() => {
    cleanup();
});

describe("BudgetProgress", () => {
    it("displays the category name and budget amounts", () => {
        render(
            <BudgetProgress
                categoryName="Food"
                spent={150}
                budgetAmount={300}
            />
        );

        expect(screen.getByText("Food")).toBeTruthy();
        expect(screen.getByText("150.00 € / 300.00 €")).toBeTruthy();
        expect(screen.getByText("150.00 € remaining")).toBeTruthy();
    });

    it("shows an over-budget message when spending exceeds the budget", () => {
        render(
            <BudgetProgress
                categoryName="Food"
                spent={350}
                budgetAmount={300}
            />
        );

        const message = screen.getByText("50.00 € over budget");

        expect(message).toBeTruthy();
        expect(message.className).toContain("text-red-500");
    });

    it("does not display a category name when it is not provided", () => {
        render(
            <BudgetProgress
                spent={100}
                budgetAmount={200}
            />
        );

        expect(screen.getByText("100.00 € / 200.00 €")).toBeTruthy();
        expect(screen.queryByText("Food")).toBeNull();
    });

    it("limits the progress bar width to 100 percent", () => {
        const { container } = render(
            <BudgetProgress
                spent={350}
                budgetAmount={300}
            />
        );

        const progressBar = container.querySelector(".h-full.rounded-full");

        expect(progressBar?.getAttribute("style")).toContain("width: 100%");
    });

    it("handles a zero budget", () => {
        const { container } = render(
            <BudgetProgress
                spent={0}
                budgetAmount={0}
            />
        );

        const progressBar = container.querySelector(".h-full.rounded-full");

        expect(progressBar?.getAttribute("style")).toContain("width: 0%");
    });
});
