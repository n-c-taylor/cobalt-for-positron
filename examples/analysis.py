"""Explore fuel economy using a small sample from mtcars."""

from dataclasses import dataclass

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd


@dataclass(frozen=True)
class Trend:
    slope: float
    intercept: float

    def predict(self, weight):
        return self.slope * weight + self.intercept


# Weight in thousands of pounds, mileage in miles per gallon
cars = pd.DataFrame({
    "weight": [2.620, 2.875, 2.320, 3.215, 3.440, 3.460],
    "mpg": [21.0, 21.0, 22.8, 21.4, 18.7, 18.1],
})
cars = cars.dropna().sort_values(by="weight")

fit = Trend(*np.polyfit(cars.weight, cars.mpg, deg=1))
errors = cars.mpg - fit.predict(cars.weight)
rmse = np.sqrt(np.mean(np.square(errors)))
print(f"Slope: {fit.slope:.2f} mpg per 1,000 lb")
print(f"Prediction error: {rmse:.2f} mpg")

fig, ax = plt.subplots()
ax.scatter(cars.weight, cars.mpg, label="Cars")
ax.plot(cars.weight, fit.predict(cars.weight), label="Linear fit")
ax.set(xlabel="Weight (1,000 lb)", ylabel="Fuel economy (mpg)")
ax.legend()
plt.show()
