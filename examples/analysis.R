# Fuel economy by transmission
summarize_cars <- function(cars, minimum = 2L) {
  cars |>
    dplyr::mutate(
      transmission = ifelse(am == 1, "Manual", "Automatic")
    ) |>
    dplyr::group_by(transmission, cyl) |>
    dplyr::summarise(
      count = sum(is.finite(mpg)),
      average = round(mean(mpg[is.finite(mpg)]), 1),
      .groups = "drop"
    ) |>
    dplyr::filter(count >= minimum)
}

results <- summarize_cars(mtcars)
model <- lm(mpg ~ wt + cyl, data = mtcars)
print(results)

# Map existing columns to aesthetics
library(ggplot2)
ggplot(results, aes(x = cyl, y = average, colour = transmission)) +
  geom_point(size = 3) +
  labs(x = "Cylinders", y = "Miles per gallon") +
  theme_minimal()
