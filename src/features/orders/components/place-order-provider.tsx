'use client';

import {
  createContext,
  TransitionStartFunction,
  useContext,
  useState,
  useTransition,
} from 'react';

// State the place-order page shares between the payment card (left column:
// bank transfer slip and WhatsApp tick) and the Place order button (in the
// order summary, right column).
type PlaceOrderState = {
  paymentMethod: string;
  slip: File | null;
  setSlip: (file: File | null) => void;
  sentOnWhatsApp: boolean;
  setSentOnWhatsApp: (sent: boolean) => void;
  isPending: boolean;
  startTransition: TransitionStartFunction;
};

const PlaceOrderContext = createContext<PlaceOrderState | null>(null);

export const PlaceOrderProvider = ({
  paymentMethod,
  children,
}: {
  paymentMethod: string;
  children: React.ReactNode;
}) => {
  const [slip, setSlip] = useState<File | null>(null);
  const [sentOnWhatsApp, setSentOnWhatsApp] = useState(false);
  const [isPending, startTransition] = useTransition();

  return (
    <PlaceOrderContext.Provider
      value={{
        paymentMethod,
        slip,
        setSlip,
        sentOnWhatsApp,
        setSentOnWhatsApp,
        isPending,
        startTransition,
      }}
    >
      {children}
    </PlaceOrderContext.Provider>
  );
};

export function usePlaceOrder() {
  const state = useContext(PlaceOrderContext);
  if (!state) {
    throw new Error('usePlaceOrder must be used inside <PlaceOrderProvider>');
  }
  return state;
}
