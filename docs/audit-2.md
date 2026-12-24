# Second audit: does it help people finish?

The [first audit](audit.md) asked if an owner could understand Livery. This one asks if Livery helps them get to the end. I went through it as someone who runs a small shop, from the first visit to the chat on their website, and stopped wherever I was left to work something out alone.

This is a review by the designer, not a test with users. The [test plan](user-test.md) is still to be run.

## What I found

| # | Moment | What happens | Harm |
| --- | --- | --- | --- |
| 1 | First visit | The page looks finished. Our green is already picked and praised as "easy to read". Nothing says where to begin. | High |
| 2 | After each choice | Nothing changes except the chat. No sign that a step is done, or what comes next. | High |
| 3 | After copying | "Copied" shows for two seconds and then the page looks as if nothing happened. This is when the owner leaves for WordPress, the hardest part. | High |
| 4 | Copying is blocked | The box to copy by hand also vanishes after two seconds, before anyone could use it. A bug. | High |
| 5 | Changing the design after pasting | The website keeps the old design. Livery knows and says nothing. | High |
| 6 | Coming back later | The design is gone, unless they kept the link. Nothing warned them. | High |
| 7 | It did not work | The steps end at "refresh the page". No help if the chat looks the same. | High |
| 8 | Finding the right box | Two routes through WordPress, and no way to tell which one is theirs. | Medium |
| 9 | Wix, Squarespace and others | AI Connect works there. Livery has no steps for them. | Medium |
| 10 | No logo file at hand | The colour is right there on their website, and there is no way to take it. | Medium |
| 11 | "Does your website have a dark version?" | Many owners do not know, and nothing says how to find out. | Medium |
| 12 | The chat says "Ask the bookshop" | Nothing says that it is an example and that their own words stay. | Low |
| 13 | Copy link | It does not say a link to what, or what it is for. | Low |

## The cause

Livery knew where people were and kept it to itself. It knew no colour had been picked, that the design had changed since it was copied, and that two things were hard to see. It showed all its controls at once and left the owner to work out the order.

## What to do

**One line that always says the next thing**, with a button that does it. It reads what the owner has done, so it never asks for something that is finished.

I turned down three other ways to do this:

- **A tour on the first visit.** People close it, and it is gone when they need it.
- **Locking step 2 until step 1 is done.** It gets in the way of anyone who knows what they want.
- **A chat assistant.** Owners would have to know what to ask. The next step is already known.

## What happened to each finding

| # | Outcome |
| --- | --- |
| 1 | Fixed. The guide says to start with your colour. Our green is not marked as chosen, and nothing is judged until you pick. |
| 2 | Fixed. Each step gets a tick, the current one stands out, and the guide moves on. |
| 3 | Fixed. The guide stays on "Now paste it in WordPress" until you say that it worked. |
| 4 | Fixed. The box stays, and copying from it counts. |
| 5 | Fixed. The guide says to copy it again and replace what you pasted. |
| 6 | Fixed. The design and the progress are kept in the browser. Nothing is sent. |
| 7 | Fixed. "It looks the same" opens a short list of things to try, and ends with a message to send to someone. |
| 8 | Better. Livery opens the Appearance page of your own WordPress and says which way to go for what you see there. I found no single link that is sure to open the right box in every theme. |
| 9 | Fixed. Steps for sites where the chat was pasted in as code. |
| 10 | Fixed in Chrome and Edge on a computer, where you can pick the colour from your website on screen. Other browsers cannot do this, so they do not show the button. |
| 11 | Fixed. One sentence on how to find out. |
| 12 | Fixed. One line under the chat. |
| 13 | Fixed. It says Share design. |

Found while testing the fixes: the outline from Show me stayed on after picking another colour, and "Found in your logo" stayed after picking a colour that was not from it. Both are fixed.
