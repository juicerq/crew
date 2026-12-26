import argparse
from math import ceil, comb, hypot, sqrt
from statistics import NormalDist


Z95 = NormalDist().inv_cdf(0.975)
MAX_FISHER_SIZE = 1_000


def percentage(value):
    if not value.endswith("%"):
        raise argparse.ArgumentTypeError("include the percent sign, e.g. 5%")
    rate = float(value[:-1]) / 100
    if not 0 < rate < 1:
        raise argparse.ArgumentTypeError("use a percentage strictly between 0% and 100%")
    return rate


def count(value):
    hits, _, total = value.partition("/")
    if not hits.isdecimal() or not total.isdecimal():
        raise argparse.ArgumentTypeError("use successes/eligible, e.g. 12/300")
    hits, total = int(hits), int(total)
    if total == 0 or hits > total:
        raise argparse.ArgumentTypeError("eligible must be positive and at least the success count")
    return hits, total


def wilson(hits, total):
    rate = hits / total
    scale = 1 + Z95**2 / total
    center = (rate + Z95**2 / (2 * total)) / scale
    radius = Z95 * sqrt((rate * (1 - rate) + Z95**2 / (4 * total)) / total) / scale
    lower = center - radius if hits else 0.0
    upper = center + radius if hits < total else 1.0
    return rate, lower, upper


def describe(label, counts):
    rate, low, high = wilson(*counts)
    print(f"{label} {counts[0]}/{counts[1]} = {100 * rate:.6g}% "
          f"(95% Wilson CI {100 * low:.6g}% to {100 * high:.6g}%)")
    return rate, low, high


def compare(control, treatment):
    a, low_a, high_a = describe("A", control)
    b, low_b, high_b = describe("B", treatment)
    change = b - a
    low = change - hypot(b - low_b, high_a - a)
    high = change + hypot(high_b - b, a - low_a)
    print(f"B - A {100 * change:+.6g} pp "
          f"(95% Newcombe CI {100 * low:+.6g} to {100 * high:+.6g} pp)")
    print(f"Relative change {100 * change / a:+.6g}%" if a else "Relative change undefined (zero baseline)")


def fisher_power(a, b, n):
    ways = [comb(n, k) for k in range(n + 1)]

    def binomial(rate):
        return [c * rate**k * (1 - rate)**(n - k) for k, c in enumerate(ways)]

    first = binomial(a)
    second = binomial(b)
    power = 0.0
    for total in range(2 * n + 1):
        rejection_limit = comb(2 * n, total) * 5 // 100
        both_tails = 0
        for low in range(max(0, total - n), (total + 1) // 2):
            high = total - low
            both_tails += 2 * ways[low] * ways[high]
            if both_tails > rejection_limit:
                break
            power += first[low] * second[high] + first[high] * second[low]
    return power


def plan(a, b, fisher_size=None, calendar=None):
    pooled = (a + b) / 2
    null = Z95 * sqrt(2 * pooled * (1 - pooled))
    alternative = NormalDist().inv_cdf(0.8) * sqrt(a * (1 - a) + b * (1 - b))
    size = ceil(((null + alternative) / (b - a)) ** 2)
    print(f"Approximate sample per arm {size:,} ({2 * size:,} total)")
    print("Normal approximation, equal allocation, two-sided alpha 5%, target power 80%, fixed horizon.")
    if fisher_size is not None:
        print(f"Two-sided Fisher power at {fisher_size:,} per arm: {fisher_power(a, b, fisher_size):.2%}")
    elif size * min(a, 1 - a, b, 1 - b) < 10:
        print("Sparse expected counts. For a two-sided Fisher test, check --fisher N. Otherwise verify the planned design.")
    if calendar:
        eligible, days, lag = calendar
        per_arm = fisher_size or size
        enrollment = (2 * per_arm * days + eligible - 1) // eligible
        print(f"At {eligible:,} eligible in {days:,} days across both arms, {per_arm:,} per arm needs about "
              f"{enrollment:,} enrollment days + {lag:,} follow-up and reporting days = {enrollment + lag:,} days.")


def main():
    parser = argparse.ArgumentParser(description="One binary outcome per independent unit, fixed horizon.")
    commands = parser.add_subparsers(dest="command", required=True)
    estimate = commands.add_parser("estimate", help="Wilson interval for one rate")
    estimate.add_argument("rate", type=count, metavar="successes/eligible")
    difference = commands.add_parser("compare", help="Newcombe interval for B minus A")
    difference.add_argument("a", type=count, metavar="A_successes/eligible")
    difference.add_argument("b", type=count, metavar="B_successes/eligible")
    design = commands.add_parser("plan", help="Approximate sample for two independent proportions")
    design.add_argument("baseline", type=percentage, metavar="baseline%")
    design.add_argument("target", type=percentage, metavar="target%")
    design.add_argument(
        "--fisher", type=int, metavar="N",
        help=f"also check exact two-sided Fisher power for N per arm (1 to {MAX_FISHER_SIZE})",
    )
    design.add_argument(
        "--calendar", type=int, nargs=3, metavar=("ELIGIBLE", "DAYS", "LAG"),
        help="new eligible units across both arms in DAYS, then follow-up and reporting days",
    )
    args = parser.parse_args()
    if args.command == "plan":
        if args.baseline == args.target:
            parser.error("target must differ from baseline")
        if args.fisher is not None and not 1 <= args.fisher <= MAX_FISHER_SIZE:
            parser.error(f"--fisher requires 1 to {MAX_FISHER_SIZE} units per arm for small-sample enumeration")
        if args.calendar:
            eligible, days, lag = args.calendar
            if eligible < 1 or days < 1 or lag < 0:
                parser.error("--calendar requires positive eligible and days, and nonnegative lag")
        plan(args.baseline, args.target, args.fisher, args.calendar)
    elif args.command == "compare":
        compare(args.a, args.b)
    else:
        describe("Rate", args.rate)


if __name__ == "__main__":
    main()
