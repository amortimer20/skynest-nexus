using System.Collections.Generic;

var scores = new List<int> { 86, 91, 74, 95, 88 };
var total = 0;

foreach (var score in scores)
{
    Console.WriteLine(score);
    total += score;
}

var average = (double)total / scores.Count;

Console.WriteLine($"Average: {average:F1}");
