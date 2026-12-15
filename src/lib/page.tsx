import { createContext, useContext } from "react";
import type { RouteId } from "../config/routes";

/** Which page is being shown. Set once at the top of the app. */
export const PageContext = createContext<RouteId>("home");

export const usePageId = () => useContext(PageContext);
