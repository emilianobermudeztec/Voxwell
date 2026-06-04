import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppProvider } from "@/contexts/AppContext";

import Home from "@/pages/Home";
import ClinicalPortal from "@/pages/ClinicalPortal";
import PatientDetail from "@/pages/PatientDetail";
import PsychologyModule from "@/pages/PsychologyModule";
import CaretakerSelect from "@/pages/CaretakerSelect";
import CaretakerView from "@/pages/CaretakerView";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/clinical" component={ClinicalPortal} />
      <Route path="/clinical/psychology" component={PsychologyModule} />
      <Route path="/clinical/:patientId" component={PatientDetail} />
      <Route path="/caretaker" component={CaretakerSelect} />
      <Route path="/caretaker/:patientId" component={CaretakerView} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <AppProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </AppProvider>
  );
}

export default App;
