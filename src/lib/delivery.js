export const DELIVERY = {
  insideDhaka: 80,
  outsideDhaka: 150,
};

export function getDeliveryFee(zone) {
  if (zone === "outside") return DELIVERY.outsideDhaka;
  return DELIVERY.insideDhaka; // default inside
}