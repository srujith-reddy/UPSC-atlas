cd /tmp/mod/work; A=$(python3 -c "import re;print(' '.join(re.findall(r'(\w+)=',open('/tmp/mod/work/models.py').read().split('ALL=dict(')[1].split('\n')[0])))"); [ -n "$1" ] && A="$*"
printf '%s\n' $A | grep -vE '^(park|mangrove)$' | xargs -P 3 -I{} sh -c '/tmp/mod/bv/bin/python models.py 160 14 12 {} >log_{}.txt 2>&1'
for n in park mangrove; do echo " $A " | grep -q " $n " && /tmp/mod/bv/bin/python models.py 160 14 12 $n >log_$n.txt 2>&1; done; echo done > fin.done
