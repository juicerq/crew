import customers from "../data/customers.json"
import type { Customer } from "./register"
import { remind } from "./remind"

remind(customers as Customer[], (phone, message) => console.log(phone, message))
