# Backup payo wording preview – English tone revision

**Purpose:** Review the revised Taglish and English local backup messages.
**Method:** Generated locally using `backup_payo()` with the ten existing sample fact blocks. No OpenRouter requests were made.
**Important:** These are deterministic backup-template outputs, not AI generations or live weather forecasts.

## Case 01 – Mag-ingat heat with low rain chances

**Taglish backup:**

> Based sa heat level, need mo mag-ingat, kaya mag-baon ka ng tubig at lumilim kapag nasa labas. Mababa lang ang chance ng ulan sa mga oras na nakalista, pero silipin mo pa rin ang forecast bago umalis.

**English backup:**

> Be cautious of the heat today; bring water and use an umbrella for shade when you're outdoors. The chance of rain is low today, but check the latest forecast before heading out.

## Case 02 – Rain chance is high at departure, then lower later

**Taglish backup:**

> Okay naman ang init today. Mataas ang chance ng ulan sa pag-alis mo ng 5 PM, kaya magdala ka ng payong o kapote.

**English backup:**

> The heat should be manageable today. Rain is likely when you leave at 5 PM, so bring an umbrella or raincoat.

## Case 03 – High rain chances throughout the day

**Taglish backup:**

> Okay naman ang init today. Mataas ang chance ng ulan sa mga oras na nakalista, kaya magdala ka ng payong o kapote kung lalabas ka.

**English backup:**

> The heat should be manageable today. Rain chances stay high across the forecast hours, so bring an umbrella or raincoat if you'll be out.

## Case 04 – Delikado heat with no hourly rain data

**Taglish backup:**

> Based sa heat level, delikado ang init ngayon, kaya 'wag ka muna lumabas kung hindi kailangan; kung kailangan talaga, mag-baon ka ng tubig at gumamit ng payong para may lilim habang naglalakad. Walang available na rain forecast ngayon, kaya silipin mo ulit bago bumiyahe.

**English backup:**

> It's dangerously hot out today, so avoid going out unless absolutely necessary; if you do, bring water and use an umbrella for shade. There isn't enough rain-forecast information right now, so check the latest forecast before heading out.

## Case 05 – Low rain chance at departure, higher at return

**Taglish backup:**

> Okay naman ang init today. Mababa lang ang chance ng ulan sa alis mo ng 7 AM, pero tataas ito sa uwian mo ng 5 PM, kaya magdala ka ng payong.

**English backup:**

> The heat should be manageable today. Rain chances are low when you leave at 7 AM but higher by your 5 PM trip home, so bring an umbrella for later.

## Case 06 – High rain chance in the morning, lower at return

**Taglish backup:**

> Okay naman ang init today. Mataas ang chance ng ulan sa alis mo ng 7 AM, pero mas mababa na lang sa uwian mo ng 5 PM; magdala ka pa rin ng payong sa pag-alis.

**English backup:**

> The heat should be manageable today. Rain is more likely when you leave at 7 AM, so bring an umbrella; the chance is lower by your 5 PM trip home.

## Case 07 – Mag-ingat heat with scheduled travel times

**Taglish backup:**

> Based sa heat level, need mo mag-ingat, kaya mag-baon ka ng tubig at lumilim kapag nasa labas. Mababa lang ang chance ng ulan sa alis mo ng 10 AM at sa uwian mo ng 3 PM, pero silipin mo pa rin ang forecast bago umalis.

**English backup:**

> Be cautious of the heat today; bring water and use an umbrella for shade when you're outdoors. Rain chances are low for both your 10 AM departure and 3 PM trip home, but check the forecast before heading out.

## Case 08 – Very high rain chance during the return trip

**Taglish backup:**

> Okay naman ang init today. Mababa lang ang chance ng ulan sa alis mo ng 8 AM, pero tataas ito sa uwian mo ng 6 PM, kaya magdala ka ng payong.

**English backup:**

> The heat should be manageable today. Rain chances are low when you leave at 8 AM but higher by your 6 PM trip home, so bring an umbrella for later.

## Case 09 – Laundry planning

**Taglish backup:**

> Okay naman ang init today. Mababa pa ang chance ng ulan sa mga naunang oras, pero tataas ito bandang 3 PM, kaya magdala ka ng payong kung lalabas ka.

**English backup:**

> The heat should be manageable today. Rain chances are lower earlier but rise to a high chance around 3 PM, so bring an umbrella if you'll be out then.

## Case 10 – Farm or outdoor work with later rain

**Taglish backup:**

> Okay naman ang init today. Mababa pa ang chance ng ulan sa mga naunang oras, pero tataas ito bandang 4 PM, kaya magdala ka ng payong kung lalabas ka.

**English backup:**

> The heat should be manageable today. Rain chances are lower earlier but rise to a high chance around 4 PM, so bring an umbrella if you'll be out then.

## English wording decisions from the user

- Case 01 / `Mag-ingat`: “Be cautious of the heat today; bring water and use an umbrella for shade when you're outdoors.”
- Case 02 / `OK` heat and high departure rain chance: “The heat should be manageable today. Rain is likely when you leave at 5 PM, so bring an umbrella or raincoat.”
- Case 04 / `Delikado` heat and missing rain data: “It's dangerously hot out today, so avoid going out unless absolutely necessary; if you do, bring water and use an umbrella for shade.”
- English templates are authored independently. They are not produced by translating the Taglish sentence structure.

## Review checklist

- [ ] English wording sounds natural when read aloud.
- [ ] Taglish wording follows the user-approved conversational style.
- [ ] All rain descriptions and times are supported by the supplied facts.
- [ ] No unsupported weather observations or activity-specific advice are added.
- [ ] Angela and Khair reviewed the wording.
