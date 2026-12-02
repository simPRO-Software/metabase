import {
  enterCustomColumnDetails,
  openProductsTable,
  restore,
} from "__support__/e2e/helpers";

describe("scenarios > question > custom column > typing suggestion", () => {
  beforeEach(() => {
    restore();
    cy.signInAsAdmin();

    openProductsTable({ mode: "notebook" });
    cy.findByText("Custom column").click();
  });

  it("should not suggest arithmetic operators", () => {
    enterCustomColumnDetails({ formula: "[Price] " });
    cy.findByTestId("expression-suggestions-list").should("not.exist");
  });

  it("should correctly accept the chosen field suggestion", () => {
    enterCustomColumnDetails({
      formula: "[Rating]{leftarrow}{leftarrow}{leftarrow}",
    });

    // accept the only suggested item, i.e. "[Rating]"
    cy.get("@formula").type("{enter}");

    // if the replacement is correct -> "[Rating]"
    // if the replacement is wrong -> "[Rating] ng"
    cy.contains("[Rating] ng").should("not.exist");
  });

  it("should correctly accept the chosen function suggestion", () => {
    enterCustomColumnDetails({ formula: "LTRIM([Title])" });

    // Place the cursor between "is" and "empty"
    cy.get("@formula").type("{leftarrow}".repeat(13));

    // accept the first suggested function, i.e. "length"
    cy.get("@formula").type("{enter}");

    cy.contains("length([Title])");
  });

  it("should correctly insert function suggestion with the opening parenthesis", () => {
    enterCustomColumnDetails({ formula: "LOW{enter}" });

    cy.contains("lower(");
  });

  it("should keep the highlighted suggestion visible when moving with the arrow keys", () => {
    enterCustomColumnDetails({ formula: "c" });

    cy.findByTestId("expression-suggestions-list")
      .find("li")
      .then($items => {
        const last = $items.length - 1;
        cy.get("@formula").type("{downarrow}".repeat(last));

        cy.findByTestId("expression-suggestions-list")
          .find("li")
          .eq(last)
          .then($item => {
            const popover = $item
              .closest(".tippy-box")[0]
              .getBoundingClientRect();
            const item = $item[0].getBoundingClientRect();
            expect(item.top).to.be.at.least(popover.top);
            expect(item.bottom).to.be.at.most(popover.bottom);
          });
      });
  });
});
