import React, { type ReactElement } from "react";
import { render, type RenderOptions } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

type CustomOptions = {
    route?: string;
} & Omit<RenderOptions, 'wrapper'>;

export function renderWithProviders(ui: ReactElement, options: CustomOptions = {}) {
    const { route = "/", ...renderOptions } = options;

    return {
        ...render(
            <MemoryRouter initialEntries={[route]}>
                {ui}
            </MemoryRouter>,
            renderOptions
        ),
    };
}

// eslint-disable-next-line react-refresh/only-export-components
export * from "@testing-library/react";

export default renderWithProviders;
