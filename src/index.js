// src/index.js
import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import store from "./store";
import App from "./App";
const qc = new QueryClient();
ReactDOM.createRoot(document.getElementById("root")).render(
  <Provider store={store}><QueryClientProvider client={qc}><App /></QueryClientProvider></Provider>
);
