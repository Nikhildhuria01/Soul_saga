create table menu_items(id serial primary key,category text not null,name text not null,price int not null,available boolean default true);
create table orders(id bigserial primary key,table_no int not null,status text default 'placed',paid boolean default false,created_at timestamptz default now());
create table order_items(id bigserial primary key,order_id bigint references orders(id) on delete cascade,name text,qty int,price int);
create table staff(user_id uuid primary key references auth.users on delete cascade,role text check(role in('admin','kitchen')));
alter table menu_items enable row level security;alter table orders enable row level security;alter table order_items enable row level security;alter table staff enable row level security;
create function my_role() returns text language sql security definer stable as $$select role from staff where user_id=auth.uid()$$;
create policy s_r on staff for select using(user_id=auth.uid());
create policy m_r on menu_items for select using(true);
create policy m_w on menu_items for all using(my_role()='admin') with check(my_role()='admin');
create policy o_r on orders for select using(my_role() in('admin','kitchen'));
create policy o_u on orders for update using(my_role() in('admin','kitchen'));
create policy i_r on order_items for select using(my_role() in('admin','kitchen'));
-- customers (no login) can only call this: it re-checks availability and uses DB prices
create function place_order(p_table int,p_items jsonb) returns bigint language plpgsql security definer as $$
declare o bigint;
begin
 if exists(select 1 from jsonb_to_recordset(p_items) x(id int,qty int) join menu_items m on m.id=x.id where not m.available) then raise exception 'ITEM_UNAVAILABLE';end if;
 insert into orders(table_no) values(p_table) returning id into o;
 insert into order_items(order_id,name,qty,price) select o,m.name,x.qty,m.price from jsonb_to_recordset(p_items) x(id int,qty int) join menu_items m on m.id=x.id where x.qty>0;
 return o;end $$;
grant execute on function place_order to anon,authenticated;
alter publication supabase_realtime add table menu_items,orders,order_items;
insert into menu_items(category,name,price) values
('All-Day Breakfast','The Soul Breakfast Plate',425),('All-Day Breakfast','Shakshuka',395),('All-Day Breakfast','Masala Paneer Bhurji with Brioche',285),('All-Day Breakfast','Soul Saga Benedict',395),('All-Day Breakfast','Berry Smoothie Bowl',395),('All-Day Breakfast','Green Smoothie Bowl',395),('All-Day Breakfast','Banana, Peanut Butter & Chocolate Smoothie Bowl',395),('All-Day Breakfast','Tropical Smoothie Bowl',395),('All-Day Breakfast','The Elevated Avo Toast',285),('All-Day Breakfast','Peanut Butter Banana Toast',285),('All-Day Breakfast','Eddie''s French Toastah',325),('All-Day Breakfast','Korean Bun',195),('All-Day Breakfast','Rise and Stack',325),
('Salads','Chickpea & Roasted Beet Salad',395),('Salads','Spring in a Bowl',395),('Salads','Burrata & Pesto Salad',395),('Salads','Caesar Salad',395),
('Sandwiches','Sriracha Paneer Sourdough',325),('Sandwiches','Smoked Chicken Sourdough',425),('Sandwiches','Farm Fresh Ciabatta',325),('Sandwiches','Crispy Chicken Ciabatta',425),('Sandwiches','Shroom Melt Croissant',375),('Sandwiches','Chipotle Chicken Croissant',425),
('Hand Pulled Pizzetta','Margherita',285),('Hand Pulled Pizzetta','BBQ Chicken',325),('Hand Pulled Pizzetta','Farm Fresh',285),('Hand Pulled Pizzetta','Pepperoni with Hot Honey',325),('Hand Pulled Pizzetta','Burrata and Basil',345),
('Pastas','Spaghetti Aglio e Olio',395),('Pastas','Spaghetti Pomodoro',395),('Pastas','Truffle Alfredo Fettuccine',495),('Pastas','Basil Pesto Penne',395),('Pastas','Make Your Own Pasta',475),
('Desserts & Bakes','Double Chocolate Cookie',165),('Desserts & Bakes','Oats and Cranberry Cookie',165),('Desserts & Bakes','Berry Muffin',205),('Desserts & Bakes','Chocolate Muffin',205),('Desserts & Bakes','Bombolini Custard',205),('Desserts & Bakes','Blue Berry Cheese Cake',275),('Desserts & Bakes','Butter Croissant',185),('Desserts & Bakes','Apple Biscoff Crumble Pie',275),('Desserts & Bakes','Chocolate Walnut Brownie',205),
('Classic Coffee','Espresso (Single)',175),('Classic Coffee','Espresso (Double)',195),('Classic Coffee','Americano',215),('Classic Coffee','Cappuccino',225),('Classic Coffee','Café Latte',225),('Classic Coffee','Flat White',225),('Classic Coffee','Café Mocha',245),('Classic Coffee','Macchiato',225),('Classic Coffee','Cortado',195),
('Iced Coffee','Iced Americano',225),('Iced Coffee','Iced Latte',235),('Iced Coffee','Iced Mocha',255),('Iced Coffee','Affogato',275),('Iced Coffee','Vietnamese Iced Coffee',255),('Iced Coffee','Classic Cold Coffee',255),
('Signature Coffee','Tiramisu Iced Latte',285),('Signature Coffee','Cinnamon Spiced Latte',285),('Signature Coffee','Caramel Latte',285),('Signature Coffee','Hazelnut Cappuccino',285),('Signature Coffee','Irish Cream Latte',285),
('Coolers & Refreshers','Peach Iced Tea',265),('Coolers & Refreshers','Lemon Iced Tea',265),('Coolers & Refreshers','Mint Mojito',265),('Coolers & Refreshers','Strawberry Mint Mojito',265),('Coolers & Refreshers','Masala Lemonade',265),('Coolers & Refreshers','Lychee Lemonade',265),('Coolers & Refreshers','Chilli Guava Spritz',265),('Coolers & Refreshers','Kala Khatta',265),('Coolers & Refreshers','Aam Panna',265),
('Shakes','Tropical Milk Shake',285),('Shakes','Cookie Crumble Milk Shake',285),('Shakes','Caramel Milk Shake',285),('Shakes','Belgian Chocolate Milk Shake',285),('Shakes','Hazelnut Milk Shake',285),('Shakes','Strawberry Milk Shake',285),
('Matcha Drinks','Matcha Latte (Hot)',275),('Matcha Drinks','Iced Matcha',275),('Matcha Drinks','Iced Mango Matcha',275),('Matcha Drinks','Iced Coconut Matcha',275),('Matcha Drinks','Iced Berry Matcha',275),
('Smoothies','Green Smoothie',325),('Smoothies','Banana, Peanut Butter & Chocolate Smoothie',325),('Smoothies','Tropical Smoothie',325),('Smoothies','Berry Smoothie',325);
-- STAFF LOGINS: create 2 users in Supabase > Authentication > Users, then run (use their emails):
-- insert into staff select id,'admin' from auth.users where email='admin@soulsaga.com';
-- insert into staff select id,'kitchen' from auth.users where email='kitchen@soulsaga.com';
