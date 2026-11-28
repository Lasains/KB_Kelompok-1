class MinMaxNormalizer:
    """
    Min-Max Normalization scaler for IPK (X1) and Parents' Income (X2).
    X_norm = (X - X_min) / (X_max - X_min)
    Based on Section 2.4 of Proposal Kelompok 1 (Sinsomboonthong, 2022).
    """
    def __init__(self, ipk_min: float = 1.0, ipk_max: float = 4.0, inc_min: float = 500000.0, inc_max: float = 10000000.0):
        self.ipk_min = float(ipk_min)
        self.ipk_max = float(ipk_max)
        self.inc_min = float(inc_min)
        self.inc_max = float(inc_max)

    def normalize_ipk(self, ipk: float) -> float:
        if self.ipk_max == self.ipk_min:
            return 0.0
        val = (float(ipk) - self.ipk_min) / (self.ipk_max - self.ipk_min)
        return max(0.0, min(1.0, val))

    def normalize_income(self, income: float) -> float:
        if self.inc_max == self.inc_min:
            return 0.0
        val = (float(income) - self.inc_min) / (self.inc_max - self.inc_min)
        return max(0.0, min(1.0, val))

    def denormalize_ipk(self, ipk_norm: float) -> float:
        return self.ipk_min + float(ipk_norm) * (self.ipk_max - self.ipk_min)

    def denormalize_income(self, inc_norm: float) -> float:
        return self.inc_min + float(inc_norm) * (self.inc_max - self.inc_min)
