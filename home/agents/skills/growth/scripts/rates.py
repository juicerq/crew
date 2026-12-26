import argparse
from math import ceil, hypot, sqrt
from statistics import NormalDist


Z95 = NormalDist().inv_cdf(0.975)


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


def plan(a, b):
    pooled = (a + b) / 2
    null = Z95 * sqrt(2 * pooled * (1 - pooled))
    alternative = NormalDist().inv_cdf(0.8) * sqrt(a * (1 - a) + b * (1 - b))
    size = ceil(((null + alternative) / (b - a)) ** 2)
    print(f"Approximate sample per arm {size:,} ({2 * size:,} total)")
    print("Equal allocation, two-sided alpha 5%, power 80%, fixed horizon.")
    if size * min(a, 1 - a, b, 1 - b) < 10:
        print("Sparse expected counts. Verify the design by simulation or an exact method.")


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
    args = parser.parse_args()
    if args.command == "plan":
        if args.baseline == args.target:
            parser.error("target must differ from baseline")
        plan(args.baseline, args.target)
    elif args.command == "compare":
        compare(args.a, args.b)
    else:
        describe("Rate", args.rate)


if __name__ == "__main__":
    main()
