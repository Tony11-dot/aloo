using System;
using Unit4.CollectionsLib;

public class Program
{
    public static bool NMagic(Queue<int> q, int n)
    {
        int size = 0;
        Queue<int> temp = new Queue<int>();
        while (!q.IsEmpty()) { temp.Insert(q.Remove()); size++; }
        while (!temp.IsEmpty()) q.Insert(temp.Remove());
        for (int k = n; k <= size; k += n)               // positions n, 2n, 3n, ...
            if (!IsMagic(q, k)) return false;
        return true;
    }

    // ---- Given: do not change anything below this line ----

    // Part 1 (given): true if the item at position m of q is magic; q is kept
    public static bool IsMagic(Queue<int> q, int m)
    {
        Queue<int> temp = new Queue<int>();
        int pos = 0, before = 0, value = 0, after = 0;
        bool hasAfter = false;
        while (!q.IsEmpty())                                 // one pass through temp, then back: q is kept
        {
            int x = q.Remove();
            pos++;
            if (pos == m - 1) before = x;
            else if (pos == m) value = x;
            else if (pos == m + 1) { after = x; hasAfter = true; }
            temp.Insert(x);
        }
        while (!temp.IsEmpty()) q.Insert(temp.Remove());
        return m > 1 && hasAfter && value == before + after;   // the first and the last are never magic
    }

    // Do not change Main: it reads the test, calls your method and prints the result.
    public static void Main()
    {
        Queue<int> q = TestIO.ReadQueue();
        int n = TestIO.ReadInt();
        Console.Write(TestIO.Show(NMagic(q, n)));
    }
}

// Reads the test's input and writes values the way the examples show them.
static class TestIO
{
    static string[] words;
    static int pos;

    public static int ReadInt()
    {
        if (words == null) words = Console.In.ReadToEnd().Split((char[])null, StringSplitOptions.RemoveEmptyEntries);
        return int.Parse(words[pos++]);
    }

    // n, then the n values of the chain from its first node (n = 0 is an empty chain: null)
    public static Node<int> ReadChain()
    {
        int n = ReadInt();
        Node<int> first = null, last = null;
        for (int i = 0; i < n; i++)
        {
            Node<int> node = new Node<int>(ReadInt());
            if (first == null) first = node;
            else last.SetNext(node);
            last = node;
        }
        return first;
    }

    // n, then the n values of the queue from its head to its tail
    public static Queue<int> ReadQueue()
    {
        int n = ReadInt();
        Queue<int> q = new Queue<int>();
        for (int i = 0; i < n; i++) q.Insert(ReadInt());
        return q;
    }

    public static string Show(bool b) { return b ? "true" : "false"; }

    // 4 -> 9 -> 1 -> null
    public static string Show(Node<int> lst)
    {
        System.Text.StringBuilder s = new System.Text.StringBuilder();
        for (int i = 0; lst != null; i++, lst = lst.GetNext())
        {
            if (i == 100000) return s + "... (the chain never ends: is there a cycle?)";
            s.Append(lst.GetValue()).Append(" -> ");
        }
        return s.Append("null").ToString();
    }

    // [5, 11, 6] from the head to the tail; the queue is left as it was
    public static string Show(Queue<int> q)
    {
        Queue<int> temp = new Queue<int>();
        System.Text.StringBuilder s = new System.Text.StringBuilder("[");
        while (!q.IsEmpty())
        {
            int x = q.Remove();
            if (!temp.IsEmpty()) s.Append(", ");
            s.Append(x);
            temp.Insert(x);
        }
        while (!temp.IsEmpty()) q.Insert(temp.Remove());
        return s.Append("]").ToString();
    }
}
