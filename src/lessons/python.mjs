// Each exercise runs with three inputs. Code uses ↵ to keep each editable lesson on one line.
const inputs = {
  word: ['Tea', 'Salt', 'Map'],
  n: [5, 8, 3],
  price: [80, 26, 50],
  even: [4, 7, 10],
  discount: [150, 90, 100],
  temp: [-4, 0, 8],
  nums: [
    [3, 7, 2],
    [8, 1, 5, 4],
    [2, 3, 6],
  ],
  pair: [
    [12, 3],
    [7, 4],
    [10, 5],
  ],
  names: [
    ['Tea', 'Ink', 'Wax'],
    ['Salt', 'Tea', 'Oil'],
    ['Lime', 'Mint', 'Sap'],
  ],
  repeat: [
    [3, 1, 3, 2],
    [8, 8, 2],
    [1, 3, 2, 1, 2],
  ],
  record: [
    { tea: 4, salt: 6 },
    { tea: 9, salt: 1 },
    { tea: 2, salt: 3 },
  ],
  raw: ['  Mist ', ' REEF  ', '  Coral'],
  decimal: ['25', '13', '8'],
  unsafe: ['12', 'oops', '-5'],
  line: ['Tea,20', 'Salt,8', 'Ink,13'],
  rows: [
    [
      ['A', 5],
      ['B', 4],
      ['A', 2],
    ],
    [
      ['B', 9],
      ['A', 2],
    ],
    [
      ['A', 3],
      ['B', 7],
      ['B', 2],
    ],
  ],
  grid: [
    [
      [2, 3],
      [1, 5],
    ],
    [[7], [5, 3]],
    [[8, 1], [2]],
  ],
  letters: ['level', 'map', 'noon'],
  hay: [
    [2, 8, 9],
    [1, 4, 6],
    [1, 2, 4, 8],
  ],
  order: ['ABC', 'Ship', 'abcd'],
}
const lessons = String.raw`What is programming?|A program is a recipe of exact instructions for a computer. Our editor supplies a changing value called data, like the name on a parcel. print(data) displays it. Without print the console stays empty.|word|print("Cargo:",data)|Print only the supplied value using print(data).|print(data)|Where does print send text?|Console|Your hard drive
Following instructions|Python follows these lines from top to bottom like a packing checklist. Swapping the lines changes the printed order. Run sends your instructions to the interpreter.|word|print(data)↵print("Done")|Print Ready first, then data on its own line.|print("Ready")↵print(data)|Which line runs first?|Top|Bottom
Meet Python|Python is a language with rules for names and punctuation. Like a precise address, a name must match exactly. Print and print are different names.|word|print("Port",data)|Use lowercase print to display Cargo followed by a space and data.|print("Cargo",data)|Which name is built in?|print|Print
Your first message|A label maker combines fixed words with changing facts. In print, separate values with commas to place a space between them. A missing comma can cause a syntax error.|word|print("Hello,",data)|Print Welcome followed by data and aboard, separated by spaces.|print("Welcome",data,"aboard")|What separates print arguments?|Comma|Full stop
The print function|A function is a named action. print can display several values on a receipt. Its sep setting replaces the normal space. Without quotes a separator may be parsed as code.|word|print(data,data,sep="-")|Print data twice on one line separated by a slash.|print(data,data,sep="/")|What is the default separator?|Space|Slash
Quotes and text|Quotes mark literal text like the edges of a sign. Matching single or double quotes work. Quoting data prints the name itself instead of its value.|word|print('data',data)|Print the literal word data, then its current value on a second line.|print("data")↵print(data)|What does print("data") display?|data|The input
Parentheses|Parentheses wrap a function’s inputs. Like boxes inside a parcel, len(data) counts characters before print shows the result. A missing closing bracket stops the program.|word|print("Length",len(data))|Print only the number of characters in data.|print(len(data))|Which call runs first in print(len(data))?|len|print
Variables|Assignment with = attaches a name to a value like a tag on a crate. Write the name on the left. Looking it up before assignment causes a name error.|word|cargo=data↵print(cargo)|Assign data to item and print item.|item=data↵print(item)|Which symbol assigns a value?|=|==|item\s*=
Changing a variable|Reassignment moves a label to a new value. For an inventory count, read the old value on the right before replacing it. A calculation alone does not store a change.|n|stock=data↵stock=stock+1↵print(stock)|Store data in stock, increase stock by 3 and print it.|stock=data↵stock+=3↵print(stock)|Does assignment change the name’s value?|Yes|No|stock
Strings|A string is a sequence of characters. + joins text like pieces of a shipping label. It adds no spaces automatically and cannot directly join text with numbers.|word|print("Item:"+data)|Print data immediately followed by an exclamation mark.|print(data+"!")|Does + automatically insert spaces?|No|Yes
Numbers|Integers are whole numbers. Floats can have fractions. A price inside quotes is text, so convert it with int before adding a fee. Otherwise + may join text or fail.|decimal|print(int(data)+1)|Convert the input text to an integer and print it plus 5.|print(int(data)+5)|What does int("12") produce?|A number|Text
Arithmetic|Multiply with * to price several identical crates. + adds a separate fee. Multiplication happens first, like pricing a batch before adding postage.|n|print(data*2+1)|Print the cost of data crates at 12 coins each plus 3 postage.|print(data*12+3)|What happens first in 2+3*4?|3*4|2+3
Division and remainder|Floor division // counts full boxes. Modulo % counts leftovers for positive quantities. Regular division / can give a fraction instead.|price|print(data//6,data%6)|Print the number of full boxes of 7 and remaining units, separated by a space.|print(data//7,data%7)|Which finds leftovers?|%|//
Order of operations|Parentheses group a calculation like a subtotal on an invoice. Without them a multiplier can apply to only the nearest value.|n|print((data+1)*3)|Print twice the sum of data and 4.|print((data+4)*2)|How do you force addition first?|Parentheses|Spaces
Data types|Types describe what a value can do. Use str to put a numeric ticket ID on a text label. Adding text directly to an integer causes a type error.|n|print("ID"+str(data))|Print a hash sign directly before the number using str.|print("#"+str(data))|Which converts to text?|str|int|str
Booleans|True and False are yes-or-no values, like a stock light. A comparison makes one. Quoting False produces nonempty text instead of the boolean.|price|ready=data>20↵print(ready)|Print whether data is at least 50 as a boolean.|print(data>=50)|Is 50 >= 50 true?|Yes|No
Equality|Use == to compare and != to test for differences, like checking a ticket against a booking. A single equals sign assigns instead.|price|print(data==50)|Print whether data differs from 50.|print(data!=50)|Which compares equality?|==|=
Logical operators|and requires both checks. or accepts either. A loading limit needs both a minimum and maximum. Forgetting one check lets unsuitable cargo through.|price|print(data>=20 and data<60)|Print whether data is in the inclusive interval 30 to 80.|print(30<=data<=80)|What does and require?|Both true|One true
Conditions|An if block is a fork in a route. Write a test, a colon and indented instructions. else runs when the test fails. Without else that path can be silent.|price|if data>50:↵    print("Heavy")↵else:↵    print("Light")|Print High for data at least 50, otherwise Low.|if data>=50:↵    print("High")↵else:↵    print("Low")|Which path handles a failed test?|else|if
Indentation|Leading spaces group instructions like tasks on one checklist. Four spaces are conventional. Align a line with if to run it regardless of the condition.|price|if data>50:↵    print("Check")↵print(data)|If data is below 50 print Low on its own line. Always print data afterwards.|if data<50:↵    print("Low")↵print(data)|Where does unconditional code start?|Aligned with if|Inside the block
Multiple branches|elif adds another gate on a route. Only the first true branch runs. Putting a general condition first can hide a more specific one.|temp|if data>0:↵    print("Warm")↵elif data==0:↵    print("Zero")↵else:↵    print("Cold")|Classify data as negative, zero or positive using those lowercase words.|if data<0:↵    print("negative")↵elif data==0:↵    print("zero")↵else:↵    print("positive")|How many branches of an if chain run at most?|One|All
Even and odd|A remainder of zero after division by two means pairs fit exactly. This is useful for splitting shifts. A truthy remainder instead signals odd.|even|print(data%2==0)|Print even or odd for data.|if data%2:↵    print("odd")↵else:↵    print("even")|Which remainder signals even?|0|1
Counting with range|range gives a sequence like numbered tickets. The end is excluded. Starting at zero with range(n) produces n numbers.|n|for i in range(data):↵    print(i)|Use range to print 1 through data inclusive, one per line.|for i in range(1,data+1):↵    print(i)|Does range(3) include 3?|No|Yes|range
For loops|A loop takes one entry at a time from a sequence like unloading a train. The indented action repeats. A line outside it runs just once.|nums|for value in data:↵    print(value)|Loop over data and print twice each number on its own line.|for value in data:↵    print(value*2)|What changes on each pass?|Current entry|Program text
While loops|while repeats as long as a condition holds like a countdown. Change the tested value inside the loop or it can run forever.|n|i=0↵while i<data:↵    print(i)↵    i+=1|Use while to print data down to 1, one per line.|i=data↵while i>0:↵    print(i)↵    i-=1|What ends the loop?|False condition|True condition|while
Stopping early|break exits the nearest loop like ending a search at the first match. Omitting it can print every match.|nums|for x in data:↵    if x>2:↵        print(x)↵        break|Use break to print only the first value above 4.|for x in data:↵    if x>4:↵        print(x)↵        break|Does break skip just one turn?|No|Yes|break
Skipping a turn|continue skips the rest of one pass like setting aside a damaged parcel. Unlike break, it checks the next item.|nums|for x in data:↵    if x<3:↵        continue↵    print(x)|Use continue to skip odd numbers and print each even number on a separate line.|for x in data:↵    if x%2:↵        continue↵    print(x)|What happens after continue?|Next pass|Loop ends|continue
Boss · shipping quote|Combine arithmetic and a decision like preparing a customer quote. Decide whether the threshold includes equality before writing the branch.|discount|fee=5↵if data>100:↵    fee=0↵print(data+fee)|Print the total after a 10 coin discount for orders of at least 100. Smaller orders pay full price.|if data>=100:↵    print(data-10)↵else:↵    print(data)|Is 100 eligible?|Yes|No
Lists|A list keeps entries in order like a loading queue. Square brackets retrieve an entry. Indexing starts at zero and an index beyond the end fails.|names|print(data[0])|Print the third entry using its position.|print(data[2])|Which index is third?|2|3
Changing lists|append adds one item to the end of a list like a late order. The method changes the list in place and returns None. Assigning its return loses the list.|nums|data.append(9)↵print(data)|Append the sum of the original values and print the resulting list.|data.append(sum(data))↵print(data)|What does append return?|None|A new list
Tuples|A tuple is a fixed sequence like a pair of coordinates. Unpacking gives each position a name. Too many names cause an error.|pair|pair=tuple(data)↵a,b=pair↵print(a,b)|Convert data to a tuple. Unpack price and quantity and print their product.|price,qty=tuple(data)↵print(price*qty)|Can you replace a tuple element?|No|Yes|tuple
Sets|A set keeps unique items like a register of visitors. Its display order is not guaranteed. Sort it for repeatable reporting.|repeat|print(len(set(data)))|Print a sorted list of unique numbers.|print(sorted(set(data)))|Does a set keep duplicate entries?|No|Yes
Dictionaries|A dictionary maps unique keys to values like a price board. Brackets look up a key by name. An absent key raises KeyError.|record|print(data["tea"])|Print the combined tea and salt prices.|print(data["tea"]+data["salt"])|Which part goes in brackets?|Key|Price
Safe lookups|get accepts a fallback for missing keys like a default fee. It leaves the dictionary unchanged. Without the fallback a missing key gives None.|record|print(data.get("ink",0))|Use get to print tea plus ink with a fallback ink price of 2.|print(data["tea"]+data.get("ink",2))|Does get insert a missing entry?|No|Yes|get
Slicing|A slice extracts part of a list like reading a page range. The stop index is excluded. Negative indices count from the end.|names|print(data[:2])|Print a list of the last two items.|print(data[-2:])|Which index is the last item?|-1|0
Functions|def gives a reusable task a name like a packing routine. Calling it runs the body. A definition alone produces no printed result.|n|def show():↵    print(data)↵show()|Define show and call it to print three times data.|def show():↵    print(data*3)↵show()|What runs the body?|Calling show()|Defining show|def\s+show
Parameters|A parameter is an input name in a definition like a blank on a form. Supply its value at the call site. A missing required input raises a type error.|n|def double(n):↵    print(n*2)↵double(data)|Define square with one parameter and call it on data to print the squared value.|def square(n):↵    print(n*n)↵square(data)|Where is a parameter declared?|Definition|Console|def\s+square
Arguments|Arguments are actual values you send into a function. Named arguments label the boxes. Swapping positional values can reverse subtraction.|pair|def cost(price,qty):↵    print(price*qty)↵cost(qty=data[1],price=data[0])|Define subtract(a,b) and call it with named arguments to print the first input minus the second.|def subtract(a,b):↵    print(a-b)↵subtract(a=data[0],b=data[1])|Which binds a value by name?|a=5|5 alone|def\s+subtract
Return values|return hands a result to the caller like a receipt. print only shows it. Without return the caller receives None.|n|def fee(n):↵    return n+1↵print(fee(data))|Define fee returning data plus 2 from its argument and print twice the returned value.|def fee(n):↵    return n+2↵print(fee(data)*2)|Which sends a result back?|return|print|return
Scope|Names inside a function are local labels. Assigning a local variable can leave an outer variable intact. Reading an unassigned local name fails.|n|x=data↵def local():↵    x=1↵    print(x)↵local()↵print(x)|Set x to data. In a function set local x to twice data and print it. Call the function then print outer x.|x=data↵def show():↵    x=data*2↵    print(x)↵show()↵print(x)|Which x survives outside?|Outer x|Local x|def
Handling errors|try marks a step that can fail like reading a damaged label. except ValueError catches invalid integer text. A broad catch can hide other bugs.|unsafe|try:↵    print(int(data))↵except ValueError:↵    print("Invalid")|Use try and except to print twice the converted integer, or 0 for invalid text.|try:↵    print(int(data)*2)↵except ValueError:↵    print(0)|What does int("oops") raise?|ValueError|KeyError|except
Default parameters|A default fills an optional box when a caller omits it. Explicit arguments override defaults. Avoid shared mutable defaults like lists.|n|def bill(x,fee=1):↵    return x+fee↵print(bill(data))|Define bill with a default fee of 3. Print bill(data) and bill(data,5) separated by a space.|def bill(x,fee=3):↵    return x+fee↵print(bill(data),bill(data,5))|When is a default used?|Argument omitted|Always|def\s+bill
List comprehensions|A comprehension is a compact assembly line. Read the loop, then its condition, then the expression. Moving the condition can change which values survive.|nums|print([x*2 for x in data])|Print a list of squares for values greater than 2 using a comprehension.|print([x*x for x in data if x>2])|Does the filter test the original value here?|Yes|No|\[.*for
Modules|A module is a toolbox. Import math before using math.sqrt or the name is unknown. Browser Python has a smaller library than desktop CPython.|n|import math↵print(math.sqrt(data))|Use math.ceil to print the number of pairs needed to hold data units, rounding up.|import math↵print(math.ceil(data/2))|What loads a module?|import|return|ceil
Sandbox files|A file stores text like a notebook. Use with to close it reliably. Mode w replaces its contents. The classroom filesystem disappears after a run.|word|with open("note","w") as f:↵    f.write(data)↵with open("note") as f:↵    print(f.read())|Write data in uppercase to a file. Read it back and print its contents.|with open("log","w") as f:↵    f.write(data.upper())↵with open("log") as f:↵    print(f.read())|When is the file discarded?|After this run|Never|open
Enumerating rows|enumerate pairs a counter with each entry like numbering delivery slips. Start at one for customer-facing labels. The default starts at zero.|names|for i,x in enumerate(data):↵    print(i,x)|Use enumerate to print each item with its number starting at 1, number first.|for i,x in enumerate(data,1):↵    print(i,x)|What is the default start?|0|1|enumerate
Combining sequences|zip pairs entries by position like matching labels to boxes. It stops at the shortest list, so check lengths before combining business records.|nums|print(list(zip(data,data)))|Use zip to print the list of pairs of data and its reverse.|print(list(zip(data,data[::-1])))|Where does zip stop?|Shortest list|Longest list|zip
Sorting by a key|A key function gives each item a sorting label. sorted returns a new list. Calling sort instead changes the original list.|names|print(sorted(data))|Print data sorted by word length shortest first. Preserve input order on ties.|print(sorted(data,key=len))|Does sorted change the input?|No|Yes
Parsing lines|split cuts a row at a delimiter. It returns strings, so convert price text before calculating. Use a CSV parser for quoted commas in larger files.|line|print(data.split(","))|Split the label and price. Print the label and double the numeric price separated by a space.|item,price=data.split(",")↵print(item,int(price)*2)|Which type comes out of split for each part?|String|Integer
Cleaning text|strip takes whitespace off the edges of imported names. It returns a new string. Internal spaces stay intact.|raw|print(data.strip())|Print the input in lowercase without outer spaces.|print(data.strip().lower())|Does strip remove inner spaces?|No|Yes
Dictionary comprehensions|A dictionary comprehension builds a lookup index. A repeated key overwrites the previous value, so choose unique labels.|names|print({x:len(x) for x in data}[data[0]])|Build a dictionary mapping each name to its uppercase form. Print the value for the second name.|lookup={x:x.upper() for x in data}↵print(lookup[data[1]])|What happens to repeat keys?|Last value wins|Both kept|\{.*for
Nested loops|An outer loop can visit shelves while an inner one visits boxes. Putting the inner loop outside the first processes only the last shelf.|grid|for row in data:↵    print(sum(row))|Use nested loops to print every value in row order, one per line.|for row in data:↵    for x in row:↵        print(x)|Which loop visits individual values?|Inner|Outer|for.*for
Copying lists|An assignment gives a second label to the same list. A shallow copy creates a separate outer list for a forecast. Nested objects can still be shared.|nums|copy=data[:]↵copy.append(1)↵print(data)|Copy the list, append 0 to the copy, then print original and copy on separate lines.|copy=list(data)↵copy.append(0)↵print(data)↵print(copy)|Does b=a copy a list?|No|Yes
JSON interchange|JSON carries structured values between systems like a shipping manifest. Decode text before looking up keys. Python dictionary display is not necessarily valid JSON.|record|import json↵text=json.dumps(data)↵print(json.loads(text)["tea"])|Use json.dumps and json.loads to round-trip data and print the salt value.|import json↵print(json.loads(json.dumps(data))["salt"])|Which converts JSON text to a Python value?|loads|dumps|loads
Boss · invoice batch|Turn a feed of item prices into an invoice. Split before converting and keep the product label separate from arithmetic. A text price repeated twice is not a doubled cost.|line|name,cost=data.split(",")↵print(name,int(cost)+1)|Define invoice to parse data and return the price of three units plus 2 postage. Print the returned total.|def invoice(line):↵    name,cost=line.split(",")↵    return int(cost)*3+2↵print(invoice(data))|Why convert the price?|Multiply numerically|Repeat digits|def\s+invoice
Classes|A class describes a family of objects like a blank order form. Class attributes are shared defaults. Define the class before referring to it.|n|class Rate:↵    fee=2↵print(data+Rate.fee)|Define Rate with a shared multiplier of 3. Print data times that class attribute.|class Rate:↵    multiplier=3↵print(data*Rate.multiplier)|What holds the shared default?|Class|Console|class\s+Rate
Objects|An object is one filled-in form. Calling the class creates an instance. Assigning fields on the class instead can unintentionally share state.|word|class Box:↵    pass↵b=Box()↵b.name=data↵print(b.name)|Create a Box instance named b with a label equal to data. Print its uppercase label.|class Box:↵    pass↵b=Box()↵b.label=data↵print(b.label.upper())|Which creates an instance?|Box()|Box|class\s+Box
Initialisers|__init__ fills a new object at creation. self names the instance. Assigning only a local variable loses the field after setup.|n|class Box:↵    def __init__(self,x):↵        self.x=x↵print(Box(data).x)|Create Box with a cost field set to twice its constructor input. Print Box(data).cost.|class Box:↵    def __init__(self,x):↵        self.cost=x*2↵print(Box(data).cost)|What is self here?|The instance|An input number|__init__
Methods|A method is an action attached to an object like a balance update on an account. The instance is supplied automatically on a bound call. Omitting self causes an argument error.|n|class Bill:↵    def add(self,x):↵        return x+1↵print(Bill().add(data))|Give Bill a method total taking a price and returning four times it. Print the method result for data.|class Bill:↵    def total(self,x):↵        return x*4↵print(Bill().total(data))|Which parameter receives the instance?|self|x|def\s+total
Inheritance|A subclass can reuse a base class like a specialised shipping plan. Put the parent in parentheses. Forgetting it loses inherited fields.|n|class Base:↵    fee=3↵class Local(Base):↵    pass↵print(Local.fee+data)|Define Base with fee 4 and Express inheriting Base. Print data plus the inherited fee.|class Base:↵    fee=4↵class Express(Base):↵    pass↵print(data+Express.fee)|Which class supplies the fee?|Base|Express only|Express\s*\(\s*Base
Overriding behaviour|A subclass can replace a default like a local tariff. Use the same attribute name. A spelling change creates an unrelated field.|n|class Base:↵    fee=1↵class Air(Base):↵    fee=3↵print(Air.fee)|Define Base with fee 2 and Air inheriting Base with fee 5. Print data plus each fee, Base first on one line.|class Base:↵    fee=2↵class Air(Base):↵    fee=5↵print(data+Base.fee,data+Air.fee)|Does overriding change the parent?|No|Yes|Air\s*\(
Iterators|An iterator is a bookmark that advances with next. After the last value it raises StopIteration unless a default is given. Recreating it restarts the sequence.|names|it=iter(data)↵print(next(it))|Use one iterator and next twice to print just the second element.|it=iter(data)↵next(it)↵print(next(it))|What advances a bookmark?|next|iter|next
Generators|yield pauses a function like a conveyor belt awaiting another request. return would end the stream. A generator can feed a running calculation lazily.|nums|def prices():↵    for x in data:↵        yield x↵print(sum(prices()))|Yield doubled values from a generator and print their sum.|def prices():↵    for x in data:↵        yield x*2↵print(sum(prices()))|What preserves the paused position?|yield|return|yield
Generator expressions|Parentheses around an expression with for create a lazy stream. Unlike a stored list, a consumed stream cannot be reused without rebuilding it.|nums|print(sum(x for x in data if x>2))|Print the sum of squared values using a generator expression.|print(sum(x*x for x in data))|Can a consumed generator replay itself?|No|Yes|for
Decorators|A decorator wraps a function like adding a service fee to every quote. Return the wrapper itself. Calling it too early loses the reusable function.|n|def fee(fn):↵    def wrap(x):↵        return fn(x)+1↵    return wrap↵@fee↵def price(x):↵    return x↵print(price(data))|Use a decorator to double the result of price(x) which returns x+1. Print price(data).|def double(fn):↵    def wrap(x):↵        return fn(x)*2↵    return wrap↵@double↵def price(x):↵    return x+1↵print(price(data))|What should the decorator return here?|Wrapper function|Printed result|@
Stacks|A stack works like a pile of trays. pop() removes the most recent item. Removing from an empty stack raises an error.|names|print(data.pop())|Use pop twice and print the last item then the previous one on separate lines.|print(data.pop())↵print(data.pop())|Which item leaves first?|Last added|First added|pop
Queues|A queue serves the earliest arrival first. pop(0) shifts later list entries so it suits small queues. Use an efficient deque for large workloads.|names|print(data.pop(0))|Remove the first item and print the remaining list.|data.pop(0)↵print(data)|Which item is served first?|Earliest|Latest
Frequency maps|A dictionary can act as a row of counters. get with zero starts a new count. Resetting on each pass loses earlier occurrences.|repeat|counts={}↵for x in data:↵    counts[x]=counts.get(x,0)+1↵print(len(counts))|Count occurrences with a dictionary and print the highest frequency.|counts={}↵for x in data:↵    counts[x]=counts.get(x,0)+1↵print(max(counts.values()))|Which initial count makes sense?|0|1|get
Linear search|Check values one at a time like scanning a shelf. A sentinel of -1 distinguishes failure from index zero. Stop after the first match.|hay|print(8 in data)|Print the first index of 8 using a loop, or -1 if absent.|result=-1↵for i,x in enumerate(data):↵    if x==8:↵        result=i↵        break↵print(result)|Can a match occur at index zero?|Yes|No|for
Binary search|In sorted data discard half the interval per comparison like opening a dictionary midway. Unsorted input breaks the guarantee. Move bounds past the midpoint to ensure progress.|hay|mid=len(data)//2↵print(data[mid])|Use a while loop for binary search. Print whether sorted data contains 8.|lo=0↵hi=len(data)-1↵found=False↵while lo<=hi:↵    mid=(lo+hi)//2↵    if data[mid]==8:↵        found=True↵        break↵    if data[mid]<8:↵        lo=mid+1↵    else:↵        hi=mid-1↵print(found)|What precondition matters?|Sorted input|Even length|while
Recursion|A recursive call solves a smaller version like opening nested boxes. A base case stops the chain. Without it the stack fills up.|n|def down(x):↵    if x==0:↵        return 0↵    return x+down(x-1)↵print(down(data))|Define recursive fact to multiply all integers from 1 through data. Print fact(data).|def fact(x):↵    if x<=1:↵        return 1↵    return x*fact(x-1)↵print(fact(data))|Which stops recursive calls?|Base case|Function name|def\s+fact
Automation · filenames|A naming rule automates repetitive filing. Replace spaces and standardise case before adding the extension. Forgetting to strip first leaves edge gaps.|raw|print(data.strip()+".txt")|Print the trimmed lowercase name prefixed by report_ and suffixed by .csv.|print("report_"+data.strip().lower()+".csv")|What removes edge gaps?|strip|lower
Automation · batch labels|Loops can turn a list into sequential labels like printing a packing run. Construct a fresh label for each row or the previous text may accumulate.|names|for x in data:↵    print(x.upper())|Print numbered uppercase labels like 1-TEA, one per line starting at 1.|for i,x in enumerate(data,1):↵    print(str(i)+"-"+x.upper())|How often does the label change?|Each pass|Once
Analysis · mean|The arithmetic mean represents an equal share. Divide by the observation count and round only at the end. An empty batch needs a separate rule.|nums|print(sum(data),len(data))|For a nonempty list print its mean rounded to two decimal places using round.|print(round(sum(data)/len(data),2))|When should you round?|At the end|Before summing
Analysis · median|The median is the middle sorted observation, useful when outliers distort averages. For even length average the two central entries. Sorting first is essential.|nums|x=sorted(data)↵print(x[len(x)//2])|Print the median for odd or even input. Use / for the average of the middle pair.|x=sorted(data)↵n=len(x)↵if n%2:↵    print(x[n//2])↵else:↵    print((x[n//2-1]+x[n//2])/2)|Which step comes first?|Sort|Take the middle
Business simulation · inventory|A stock ledger deducts each sale in sequence. Do not reset the balance inside the loop. A negative balance can reveal a shortage.|nums|stock=100↵for sale in data:↵    stock-=sale↵print(stock)|Start with 20 units. Print the remaining balance after each sale on separate lines.|stock=20↵for sale in data:↵    stock-=sale↵    print(stock)|Where should the starting balance go?|Before the loop|Inside every pass
Business simulation · profit|Profit equals revenue less costs. Separate fixed overhead from per-unit expenses like a stall rental and packing fees. A fixed expense applies only once.|pair|price,qty=data↵print(price*qty)|Given price and quantity, print profit after 2 per unit and a single 5 coin fixed expense.|price,qty=data↵print((price-2)*qty-5)|How often is fixed cost deducted?|Once|Per unit
Interview · palindrome|A palindrome reads the same both ways like a symmetric code. Reverse a list of characters and join them. This runtime does not support negative string slice steps. Comparing a string with itself always passes.|letters|chars=list(data)↵chars.reverse()↵print("".join(chars))|Print whether the word equals its reverse.|chars=list(data)↵chars.reverse()↵print(data=="".join(chars))|Which method reverses a list in place?|reverse|append
Interview · stable uniqueness|A set can test membership while a list remembers arrival order. Sorting the unique values would lose that original order.|repeat|print(sorted(set(data)))|Print a list with duplicates removed while keeping first appearance order.|out=[]↵for x in data:↵    if x not in out:↵        out.append(x)↵print(out)|What decides the output order?|First appearance|Numeric size
Boss · port ledger capstone|Combine a function, pair unpacking and a dictionary to reconcile a day of receipts. Add to the previous balance instead of replacing it. A missing key needs an initial zero.|rows|for port,value in data:↵    print(port,value)|Define ledger(rows) returning totals keyed by port. Print the totals for A then B on separate lines.|def ledger(rows):↵    totals={}↵    for port,value in rows:↵        totals[port]=totals.get(port,0)+value↵    return totals↵result=ledger(data)↵print(result["A"])↵print(result["B"])|Which preserves earlier entries?|Adding to the prior value|Replacing the prior value|def\s+ledger`
export const python = lessons.split('\n').map((line) => {
  const [title, idea, preset, example, task, solution, question, answer, wrong, requirement] = line
    .replaceAll('↵', '\n')
    .split('|')
  return {
    title,
    idea,
    inputs: inputs[preset],
    example,
    task,
    solution,
    question,
    answer,
    wrong,
    requirement,
  }
})
