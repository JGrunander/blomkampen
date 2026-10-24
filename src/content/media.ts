export const mapCountryCodes=['SE','NO','DK','FI','IS','FR','ES','IT','DE','GB','GB-ENG','CN','JP','IN','TH','TR','EG','KE','ZA','MA','US','CA','MX','CU','BR','AR','CL','PE','AU','NZ'];
export const availableMediaIds=[...[...'ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ'].map(letter=>'sv-handalphabet.'+letter),...mapCountryCodes.map(c=>'map.country.'+c),...['SE','NO','DK','FI','IS'].map(c=>'map.capital.'+c)];
