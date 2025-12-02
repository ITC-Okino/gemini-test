import type { PaymentProcessStatusPayload } from "./model";

export type PartyRequestMessage = {
  type: "PAYMENT_PROCESS_STATUS";
  data: PaymentProcessStatusPayload;
};
