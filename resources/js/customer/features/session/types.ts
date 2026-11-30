export type Service = 'backup' | 'stock'

export interface Outlet {
  acctno: number
  name: string
}

/** The logged-in customer, as app/Http/Resources/Customer/SessionResource.php sends it. */
export interface Customer {
  acctno: number
  name: string
  address: [line1: string | null, line2: string | null, line3: string | null]
  services: Record<Service, boolean>
  /** Their own outlet first, then the linked ones. */
  outlets: Outlet[]
}
